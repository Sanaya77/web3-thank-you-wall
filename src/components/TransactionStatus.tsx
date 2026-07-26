import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Clock, Loader, ExternalLink, X } from "lucide-react";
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
  // Fire confetti on confirmation
  useEffect(() => {
    if (status !== "confirmed") return;
    const fire = () =>
      confetti({
        particleCount: 130,
        spread: 80,
        origin: { y: 0.55 },
        colors: ["#16C784", "#D4AF37", "#F5F5F2", "#ffffff", "#34D399"],
        zIndex: 9999,
        disableForReducedMotion: true,
      });
    fire();
    const t = setTimeout(fire, 400);
    return () => clearTimeout(t);
  }, [status]);

  if (status === "idle") return null;

  const configs = {
    waiting: {
      icon: <Clock size={32} />,
      title: "Waiting for Wallet",
      desc: "Confirm the transaction in MetaMask.",
      className: "ts-waiting",
    },
    pending: {
      icon: <Loader size={32} className="ts-spin" />,
      title: "Transaction Pending",
      desc: "Mining on Sepolia… this may take a moment.",
      className: "ts-pending",
    },
    confirmed: {
      icon: <CheckCircle size={48} />,
      title: "Tip Sent Successfully",
      desc: "Your tip is permanently recorded on the Ethereum blockchain.",
      className: "ts-confirmed",
    },
    failed: {
      icon: <XCircle size={32} />,
      title: "Transaction Failed",
      desc: error ?? "Something went wrong. Please try again.",
      className: "ts-failed",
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
        transition={{ duration: 0.25 }}
      >
        <motion.div
          className={`ts-card card ${cfg.className}`}
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Dismiss */}
          {(status === "confirmed" || status === "failed") && (
            <button className="ts-close" onClick={onReset} aria-label="Dismiss">
              <X size={16} />
            </button>
          )}

          {/* Icon */}
          <motion.div
            className="ts-icon-wrap"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {cfg.icon}
          </motion.div>

          {/* Text */}
          <motion.div
            className="ts-text"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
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
                {txHash.slice(0, 20)}…{txHash.slice(-8)}
              </span>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            className="ts-actions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {etherscanUrl && (
              <a
                href={etherscanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-surface btn-sm"
                id="view-etherscan-btn"
              >
                <ExternalLink size={13} />
                View on Etherscan
              </a>
            )}
            {(status === "confirmed" || status === "failed") && (
              <motion.button
                className="btn btn-emerald btn-sm"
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
