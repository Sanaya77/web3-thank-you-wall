import { useState, useEffect } from "react";
import { BrowserProvider, formatEther } from "ethers";
import type { Eip1193Provider } from "ethers";

export function useBalance(address: string | null) {
  const [balance, setBalance] = useState<string | null>(null);

  useEffect(() => {
    if (!address || !window.ethereum) {
      setBalance(null);
      return;
    }

    let cancelled = false;

    const fetchBalance = async () => {
      try {
        const provider = new BrowserProvider(window.ethereum as Eip1193Provider);
        const bal = await provider.getBalance(address);
        if (!cancelled) setBalance(formatEther(bal));
      } catch {
        // silently ignore
      }
    };

    fetchBalance();
    const interval = setInterval(fetchBalance, 15_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [address]);

  return balance;
}
