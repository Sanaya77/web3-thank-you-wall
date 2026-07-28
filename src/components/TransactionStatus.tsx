import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Clock, Loader, ExternalLink, X, Copy, Check } from "lucide-react";
import confetti from "canvas-confetti";
import type { TxStatus } from "../types";
import "./TransactionStatus.css";

interface TransactionStatusProps {
  status: TxStatus;
  txHash: string | null;
  etherscanUrl: string | null;
  error: string | null;
  onReset: () => void;
}

export function TransactionStatus({
  status,
  txHash,
  etherscanUrl,
  error,
  onReset,
}: TransactionStatusProps) {
  const [copied, setCopied] = useState(false);

  // Fire confetti on confirmation
  useEffect(() => {
    if (status !== "confirmed") return;
    const fire = (opts: confetti.Options) =>
      confetti({
        ...opts,
        zIndex: 9999,
        disableForReducedMotion: true,
      });

    // Burst 1
    fire({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.4, y: 0.5 },
      colors: ["#22C55E", "#C8A96A", "#F8F6F2", "#4ADE80", "#10B981"],
    });
    // Burst 2
    const t1 = setTimeout(() => {
      fire({
        particleCount: 80,
        spread: 90,
        origin: { x: 0.6, y: 0.55 },
        colors: ["#22C55E", "#C8A96A", "#F8F6F2", "#4ADE80"],
      });
    }, 350);
    // Burst 3
    const t2 = setTimeout(() => {
      fire({
        particleCount: 50,
        spread: 100,
        origin: { x: 0.5, y: 0.45 },
        colors: ["#22C55E", "#C8A96A"],
      });
    }, 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [status]);

  if (status === "idle") return null;

  const copyHash = () => {
    if (!txHash) return;
    navigator.clipboard.writeText(txHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const configs = {
    waiting: {
      icon: <Clock size={36} />,
      title: "Waiting for Wallet",
      desc: "Please confirm the transaction in MetaMask.",
      className: "ts--waiting",
    },
    pending: {
      icon: <Loader size={36} className="ts-spin" />,
      title: "Transaction Pending",
      desc: "Mining on Sepolia… this may take a moment.",
      className: "ts--pending",
    },
    confirmed: {
      icon: <CheckCircle size={56} />,
      title: "Tip Sent Successfully!",
      desc: "Your tip is permanently recorded on the Ethereum blockchain.",
      className: "ts--confirmed",
    },
    failed: {
      icon: <XCircle size={36} />,
      title: "Transaction Failed",
      desc: error ?? "Something went wrong. Please try again.",
      className: "ts--failed",
    },
  };

  const cfg = configs[status];

  return (
    <AnimatePresence>
      <motion.div
        className="ts-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className={`ts-card ${cfg.className}`}
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Dismiss */}
          {(status === "confirmed" || status === "failed") && (
            <button className="ts-close" onClick={onReset} aria-label="Dismiss">
              <X size={18} />
            </button>
          )}

          {/* Icon */}
          <motion.div
            className="ts-icon-wrap"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {cfg.icon}
          </motion.div>

          {/* Text */}
          <motion.div
            className="ts-text"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <h3 className="ts-title">{cfg.title}</h3>
            <p className="ts-desc">{cfg.desc}</p>
          </motion.div>

          {/* Tx hash */}
          {txHash && (
            <motion.div
              className="ts-hash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              <span className="mono ts-hash-text">
                {txHash.slice(0, 16)}…{txHash.slice(-8)}
              </span>
              <button className="ts-hash-copy" onClick={copyHash} aria-label="Copy hash">
                {copied ? <Check size={12} /> : <Copy size={12} />}
              </button>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            className="ts-actions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {etherscanUrl && (
              <a
                href={etherscanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-surface btn-sm btn-pill"
                id="view-etherscan-btn"
              >
                <ExternalLink size={13} />
                View on Etherscan
              </a>
            )}
            {(status === "confirmed" || status === "failed") && (
              <motion.button
                className="btn btn-emerald btn-sm btn-pill"
                onClick={onReset}
                id="tx-reset-btn"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {status === "confirmed" ? "Send Another" : "Try Again"}
              </motion.button>
            )}
          </motion.div>

          {/* Success glow */}
          {status === "confirmed" && <div className="ts-glow" aria-hidden="true" />}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
