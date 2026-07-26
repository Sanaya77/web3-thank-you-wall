import { useState, useEffect, useCallback } from "react";
import type { WalletState } from "../types";
import { SEPOLIA_CHAIN_ID } from "../config";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

const DEFAULT_STATE: WalletState = {
  address: null,
  chainId: null,
  isConnected: false,
  isWrongNetwork: false,
};

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>(DEFAULT_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMetaMask = Boolean(window.ethereum?.isMetaMask);

  const buildState = useCallback((address: string | null, chainId: number | null): WalletState => ({
    address,
    chainId,
    isConnected: Boolean(address),
    isWrongNetwork: chainId !== null && chainId !== SEPOLIA_CHAIN_ID,
  }), []);

  // Attempt to restore already-connected session silently
  useEffect(() => {
    if (!window.ethereum) return;

    const restore = async () => {
      try {
        const accounts = await window.ethereum!.request({ method: "eth_accounts" }) as string[];
        if (accounts.length === 0) return;
        const chainHex = await window.ethereum!.request({ method: "eth_chainId" }) as string;
        const chainId = parseInt(chainHex, 16);
        setWallet(buildState(accounts[0], chainId));
      } catch {
        // silently ignore
      }
    };

    restore();
  }, [buildState]);

  // Listen for account and chain changes
  useEffect(() => {
    if (!window.ethereum) return;

    const onAccountsChanged = (accounts: unknown) => {
      const accs = accounts as string[];
      if (accs.length === 0) {
        setWallet(DEFAULT_STATE);
      } else {
        setWallet((prev) => buildState(accs[0], prev.chainId));
      }
    };

    const onChainChanged = (chainHex: unknown) => {
      const chainId = parseInt(chainHex as string, 16);
      setWallet((prev) => buildState(prev.address, chainId));
    };

    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);

    return () => {
      window.ethereum!.removeListener("accountsChanged", onAccountsChanged);
      window.ethereum!.removeListener("chainChanged", onChainChanged);
    };
  }, [buildState]);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask not detected. Please install it from metamask.io");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" }) as string[];
      const chainHex = await window.ethereum.request({ method: "eth_chainId" }) as string;
      const chainId = parseInt(chainHex, 16);
      setWallet(buildState(accounts[0], chainId));
    } catch (err: unknown) {
      const e = err as { code?: number; message?: string };
      if (e.code === 4001) {
        setError("Connection rejected. Please approve in MetaMask.");
      } else {
        setError(e.message ?? "Failed to connect wallet.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [buildState]);

  const switchToSepolia = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }],
      });
    } catch (err: unknown) {
      const e = err as { code?: number };
      // 4902 = chain not added; try adding it
      if (e.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
                chainName: "Sepolia Testnet",
                nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://rpc.sepolia.org"],
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });
        } catch {
          setError("Failed to add Sepolia network.");
        }
      }
    }
  }, []);

  return { wallet, isLoading, error, hasMetaMask, connect, switchToSepolia };
}
