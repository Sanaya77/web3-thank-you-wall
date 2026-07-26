import { motion } from "framer-motion";
import { Wallet, Copy, Check, AlertTriangle, RefreshCw } from "lucide-react";
import { useState } from "react";
import type { WalletState } from "../types";
import "./WalletCard.css";

interface WalletCardProps {
  wallet: WalletState;
  isLoading: boolean;
  error: string | null;
  hasMetaMask: boolean;
  balance: string | null;
  onConnect: () => void;
  onSwitchNetwork: () => void;
}

function truncate(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 75) % 360;
  return `linear-gradient(135deg, hsl(${h1},60%,45%), hsl(${h2},65%,35%))`;
}

function getNetworkName(chainId: number | null): string {
  const names: Record<number, string> = {
    1: "Ethereum Mainnet",
    11155111: "Sepolia",
    5: "Goerli",
    137: "Polygon",
    80001: "Mumbai",
  };
  return chainId !== null ? (names[chainId] ?? `Chain ${chainId}`) : "—";
}

export function WalletCard({
  wallet, isLoading, error, hasMetaMask, balance, onConnect, onSwitchNetwork,
}: WalletCardProps) {
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (!wallet.address) return;
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      className="wallet-card card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      id="wallet-card"
    >
      {/* Header */}
      <div className="wc-header">
        <div className="wc-header-left">
          <Wallet size={16} className="wc-header-icon" />
          <span className="wc-header-title">Wallet</span>
        </div>
        {wallet.isConnected ? (
          <span className="badge badge-emerald">
            <span className="pulse-dot" style={{ width: 6, height: 6 }} />
            Connected
          </span>
        ) : (
          <span className="badge badge-slate">Disconnected</span>
        )}
      </div>

      <div className="wc-divider" />

      {wallet.isConnected ? (
        <div className="wc-body">
          {/* Avatar + address row */}
          <div className="wc-identity">
            <div
              className="wc-avatar"
              style={{ background: getAvatarGradient(wallet.address!) }}
            >
              {wallet.address!.slice(2, 4).toUpperCase()}
            </div>
            <div className="wc-address-group">
              <span className="wc-address mono">{truncate(wallet.address!)}</span>
              <button
                className="wc-copy-btn"
                onClick={copyAddress}
                title="Copy address"
                aria-label="Copy address"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          {/* Stats grid */}
          <div className="wc-stats">
            <div className="wc-stat">
              <span className="wc-stat-label">Network</span>
              <span className="wc-stat-value">{getNetworkName(wallet.chainId)}</span>
            </div>
            <div className="wc-stat-sep" />
            <div className="wc-stat">
              <span className="wc-stat-label">Balance</span>
              <span className="wc-stat-value wc-balance">
                {balance !== null
                  ? `Ξ ${parseFloat(balance).toFixed(4)}`
                  : "—"}
              </span>
            </div>
          </div>

          {/* Wrong network */}
          {wallet.isWrongNetwork && (
            <div className="wc-warning">
              <AlertTriangle size={14} className="wc-warn-icon" />
              <div>
                <p className="wc-warn-title">Wrong Network</p>
                <p className="wc-warn-desc">
                  Switch to Sepolia to send tips.
                </p>
              </div>
              <motion.button
                className="btn btn-sm wc-switch-btn"
                onClick={onSwitchNetwork}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                id="switch-network-btn"
              >
                <RefreshCw size={12} />
                Switch
              </motion.button>
            </div>
          )}
        </div>
      ) : (
        <div className="wc-empty">
          <p className="wc-empty-text">
            {!hasMetaMask
              ? "MetaMask is not installed."
              : "Connect your wallet to get started."}
          </p>
          {hasMetaMask ? (
            <motion.button
              id="wallet-connect-btn"
              className="btn btn-emerald btn-sm"
              onClick={onConnect}
              disabled={isLoading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {isLoading
                ? <><span className="btn-spinner" style={{ width: 12, height: 12, borderTopColor: "#09090B" }} /> Connecting…</>
                : "Connect MetaMask"
              }
            </motion.button>
          ) : (
            <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer" className="btn btn-emerald btn-sm">
              Install MetaMask
            </a>
          )}
          {error && <p className="wc-error">{error}</p>}
        </div>
      )}
    </motion.div>
  );
}
