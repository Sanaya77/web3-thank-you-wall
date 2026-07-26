import { useState, useCallback, useEffect, useRef } from "react";
import { BrowserProvider, Contract, parseEther, formatEther } from "ethers";
import type { Eip1193Provider } from "ethers";
import type { Tip, TxStatus } from "../types";
import { CONTRACT_ADDRESS, CONTRACT_ABI, ETHERSCAN_BASE } from "../config";

function getProvider() {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return new BrowserProvider(window.ethereum as Eip1193Provider);
}

export function useContract(address: string | null) {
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
      const provider = getProvider();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

      const filter = contract.filters.NewTip();
      const events = await contract.queryFilter(filter, 0, "latest");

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
      const provider = getProvider();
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
      const provider = getProvider();
      const bal = await provider.getBalance(CONTRACT_ADDRESS);
      setContractBalance(formatEther(bal));
    } catch (err) {
      console.error("Failed to fetch contract balance:", err);
    }
  }, []);

  // ── Listen for new tips ──
  const subscribeLive = useCallback(() => {
    if (!CONTRACT_ADDRESS || !CONTRACT_ABI.length || !window.ethereum) return;

    const provider = getProvider();
    const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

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

      setTips((prev) => [newTip, ...prev]);
      fetchContractBalance();
    };

    contract.on("NewTip", handler);

    listenerRef.current = () => {
      contract.off("NewTip", handler);
    };
  }, [fetchContractBalance]);

  // ── Init on wallet connect ──
  useEffect(() => {
    if (address) {
      fetchTips();
      fetchOwner();
      fetchContractBalance();
      subscribeLive();
    }

    return () => {
      if (listenerRef.current) {
        listenerRef.current();
        listenerRef.current = null;
      }
    };
  }, [address, fetchTips, fetchOwner, fetchContractBalance, subscribeLive]);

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