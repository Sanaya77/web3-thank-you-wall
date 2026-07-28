import { useState, useCallback, useEffect, useRef } from "react";
import { BrowserProvider, JsonRpcProvider, Contract, parseEther, formatEther } from "ethers";
import type { Eip1193Provider } from "ethers";
import type { Tip, TxStatus } from "../types";
import { CONTRACT_ADDRESS, CONTRACT_ABI, ETHERSCAN_BASE } from "../config";

const SEPOLIA_RPC_ENDPOINTS = [
  "https://sepolia.drpc.org",
  "https://ethereum-sepolia-rpc.publicnode.com",
  "https://rpc-sepolia.rockx.com",
];

const CONTRACT_DEPLOY_BLOCK = 11300000;
const CHUNK_SIZE = 9000;

function getProvider() {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return new BrowserProvider(window.ethereum as Eip1193Provider);
}

function getReadOnlyProvider() {
  if (window.ethereum) {
    try {
      return new BrowserProvider(window.ethereum as Eip1193Provider);
    } catch {
      // fallback to public RPC
    }
  }
  return new JsonRpcProvider(SEPOLIA_RPC_ENDPOINTS[0]);
}

export function useContract(_address: string | null) {
  const [tips, setTips] = useState<Tip[]>([]);
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [isLoadingTips, setIsLoadingTips] = useState(false);
  const [contractOwner, setContractOwner] = useState<string | null>(null);
  const [contractBalance, setContractBalance] = useState<string>("0");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const listenerRef = useRef<(() => void) | null>(null);

  // ── Fetch all historical NewTip events ──
  const fetchTips = useCallback(async () => {
    if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length) return;

    setIsLoadingTips(true);

    try {
      // Build list of providers to try (MetaMask first, then public Sepolia RPCs)
      const providersToTry: (BrowserProvider | JsonRpcProvider)[] = [];
      if (window.ethereum) {
        try {
          providersToTry.push(new BrowserProvider(window.ethereum as Eip1193Provider));
        } catch {
          // ignore
        }
      }
      for (const url of SEPOLIA_RPC_ENDPOINTS) {
        providersToTry.push(new JsonRpcProvider(url));
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let events: any[] = [];
      let fetchSuccess = false;

      for (const provider of providersToTry) {
        try {
          const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
          const filter = contract.filters.NewTip();

          const latestBlock = await provider.getBlockNumber();
          const startBlock = Math.max(CONTRACT_DEPLOY_BLOCK, latestBlock - 200000);

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let allLogs: any[] = [];
          for (let from = startBlock; from <= latestBlock; from += CHUNK_SIZE) {
            const to = Math.min(latestBlock, from + CHUNK_SIZE - 1);
            const logs = await contract.queryFilter(filter, from, to);
            allLogs = allLogs.concat(logs);
          }

          events = allLogs;
          fetchSuccess = true;
          break;
        } catch (err) {
          console.warn("Failed fetching tips with provider, trying fallback:", err);
        }
      }

      if (fetchSuccess) {
        const parsed: Tip[] = events
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((e: any) => ({
            sender: e.args[0],
            amount: formatEther(e.args[1]),
            message: e.args[2],
            timestamp: Number(e.args[3]),
            txHash: e.transactionHash,
          }))
          .reverse();

        setTips(parsed);
      }
    } catch (err) {
      console.error("Failed to fetch tips:", err);
    } finally {
      setIsLoadingTips(false);
    }
  }, []);

  // ── Fetch contract owner ──
  const fetchOwner = useCallback(async () => {
    if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length) return;
    try {
      const provider = getReadOnlyProvider();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      const owner: string = await contract.owner();
      setContractOwner(owner.toLowerCase());
    } catch (err) {
      console.error("Failed to fetch owner:", err);
    }
  }, []);

  // ── Fetch contract balance ──
  const fetchContractBalance = useCallback(async () => {
    if (!CONTRACT_ADDRESS) return;
    try {
      const provider = getReadOnlyProvider();
      const bal = await provider.getBalance(CONTRACT_ADDRESS);
      setContractBalance(formatEther(bal));
    } catch (err) {
      console.error("Failed to fetch contract balance:", err);
    }
  }, []);

  // ── Listen for new tips ──
  const subscribeLive = useCallback(() => {
    if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length || !window.ethereum) return;

    try {
      const provider = getProvider();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const handler = (
        sender: string,
        amount: bigint,
        message: string,
        timestamp: bigint,
        event: { transactionHash: string }
      ) => {
        const newTip: Tip = {
          sender,
          amount: formatEther(amount),
          message,
          timestamp: Number(timestamp),
          txHash: event.transactionHash,
        };

        setTips((prev) => {
          if (prev.some((t) => t.txHash === newTip.txHash)) return prev;
          return [newTip, ...prev];
        });
        fetchContractBalance();
      };

      contract.on("NewTip", handler);

      listenerRef.current = () => {
        contract.off("NewTip", handler);
      };
    } catch {
      // live subscription optional if provider doesn't support WebSocket/events
    }
  }, [fetchContractBalance]);

  // ── Init on mount & when address changes ──
  useEffect(() => {
    fetchTips();
    fetchOwner();
    fetchContractBalance();
    subscribeLive();

    return () => {
      if (listenerRef.current) {
        listenerRef.current();
        listenerRef.current = null;
      }
    };
  }, [fetchTips, fetchOwner, fetchContractBalance, subscribeLive]);

  // ── Send tip ──
  const sendTip = useCallback(
    async (ethAmount: string, message: string) => {
      if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length) {
        setTxError(
          "Contract not configured. Please add the contract address and ABI in config.ts"
        );
        setTxStatus("failed");
        return;
      }

      setTxStatus("waiting");
      setTxHash(null);
      setTxError(null);

      try {
        const provider = getProvider();
        const signer = await provider.getSigner();
        const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        const value = parseEther(ethAmount);
        const tx = await contract.tip(message, { value });

        setTxStatus("pending");
        setTxHash(tx.hash);

        await tx.wait();

        setTxStatus("confirmed");

        await fetchTips();
        await fetchContractBalance();
      } catch (err: unknown) {
        const e = err as {
          code?: string;
          message?: string;
          reason?: string;
        };

        console.error("sendTip error:", e);

        if (e.code === "ACTION_REJECTED") {
          setTxStatus("idle");
          setTxError("Transaction rejected in MetaMask.");
        } else {
          setTxStatus("failed");
          setTxError(e.reason ?? e.message ?? "Transaction failed.");
        }
      }
    },
    [fetchTips, fetchContractBalance]
  );

  // ── Withdraw (owner only) ──
  const withdraw = useCallback(async () => {
    if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length) return;
    setIsWithdrawing(true);
    try {
      const provider = getProvider();
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.withdraw();
      await tx.wait();
      await fetchContractBalance();
    } catch (err) {
      console.error("Withdraw failed:", err);
    } finally {
      setIsWithdrawing(false);
    }
  }, [fetchContractBalance]);

  const resetTx = useCallback(() => {
    setTxStatus("idle");
    setTxHash(null);
    setTxError(null);
  }, []);

  return {
    tips,
    txStatus,
    txHash,
    txError,
    txEtherscanUrl: txHash ? `${ETHERSCAN_BASE}${txHash}` : null,
    isLoadingTips,
    contractOwner,
    contractBalance,
    isWithdrawing,
    sendTip,
    fetchTips,
    resetTx,
    withdraw,
  };
}