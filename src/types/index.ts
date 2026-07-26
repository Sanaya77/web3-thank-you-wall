// Shared TypeScript types for The Thank-You Wall

export interface Tip {
  sender: string;       // wallet address (mapped from 'from' event field)
  amount: string;       // Human-readable ETH e.g. "0.05"
  message: string;
  timestamp: number;    // Unix epoch seconds
  txHash: string;
}

export type TxStatus =
  | "idle"
  | "waiting"    // Waiting for user to confirm in MetaMask
  | "pending"    // Tx submitted, mining
  | "confirmed"  // Mined successfully
  | "failed";    // Rejected or reverted

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isWrongNetwork: boolean;
}

export interface AnalyticsData {
  totalSupport: string;          // formatted ETH
  totalSupporters: number;
  totalTransactions: number;
  topSupporter: { address: string; amount: string } | null;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  message?: string;
}
