import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { ArrowDownToLine, ExternalLink, Shield } from "lucide-react";
import { CONTRACT_ADDRESS, CREATOR_CONFIG } from "../config";
import "./CreatorProfile.css";

interface CreatorProfileProps {
  contractBalance: string;
  contractOwner: string | null;
  walletAddress: string | null;
  isWithdrawing: boolean;
  tips: { sender: string; amount: string; timestamp: number }[];
  onWithdraw: () => void;
}

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 80) % 360;
  return `linear-gradient(135deg, hsl(${h1},55%,42%), hsl(${h2},65%,32%))`;
}

function truncate(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function CreatorProfile({
  contractBalance,
  contractOwner,
  walletAddress,
  isWithdrawing,
  tips,
  onWithdraw,
}: CreatorProfileProps) {
  const isOwner =
    !!walletAddress &&
    !!contractOwner &&
    walletAddress.toLowerCase() === contractOwner;

  // Only render for owner
  if (!isOwner) return null;

  const recentTips = tips.slice(0, 5);

  const avatarStyle = CONTRACT_ADDRESS
    ? { background: getAvatarGradient(CONTRACT_ADDRESS) }
    : { background: "linear-gradient(135deg, #C8A96A, #a08950)" };

  return (
    <motion.section
      className="section-sm owner-section"
      id="owner-panel"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={fadeUp}
    >
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow" style={{ color: "var(--gold)" }}>
            Owner Panel
          </p>
          <h2>Dashboard</h2>
        </div>

        <div className="owner-grid">
          {/* Balance card */}
          <div className="owner-balance card owner-card--gold">
            <div className="owner-balance-header">
              <div className="owner-avatar" style={avatarStyle}>
                {CREATOR_CONFIG.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="owner-name">{CREATOR_CONFIG.name}</h3>
                <span className="owner-addr mono">
                  {CONTRACT_ADDRESS ? truncate(CONTRACT_ADDRESS) : "—"}
                </span>
              </div>
            </div>

            <div className="owner-balance-display">
              <span className="owner-balance-label">Contract Balance</span>
              <span className="owner-balance-value">
                <span className="owner-balance-sym">Ξ</span>
                {parseFloat(contractBalance).toFixed(4)}
              </span>
            </div>

            <div className="owner-actions">
              <motion.button
                className="btn btn-gold btn-full btn-lg"
                onClick={onWithdraw}
                disabled={isWithdrawing || parseFloat(contractBalance) === 0}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
              >
                {isWithdrawing ? (
                  <><span className="btn-spinner" style={{ borderTopColor: "#0E0F11" }} /> Withdrawing…</>
                ) : (
                  <><ArrowDownToLine size={15} /> Withdraw Funds</>
                )}
              </motion.button>
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm btn-full"
              >
                <ExternalLink size={12} /> View Contract
              </a>
            </div>
          </div>

          {/* Recent tips */}
          <div className="owner-recent card">
            <div className="owner-recent-header">
              <Shield size={14} />
              <span>Recent Tips</span>
            </div>
            {recentTips.length === 0 ? (
              <p className="owner-recent-empty">No tips received yet.</p>
            ) : (
              <div className="owner-recent-list">
                {recentTips.map((tip, i) => (
                  <div className="owner-tip-row" key={i}>
                    <span className="mono owner-tip-addr">{truncate(tip.sender)}</span>
                    <span className="owner-tip-amount">Ξ {parseFloat(tip.amount).toFixed(4)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
