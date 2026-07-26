import React from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";

import { Code2, Globe, MessageCircle, ArrowDownToLine, ExternalLink } from "lucide-react";
import { CONTRACT_ADDRESS, CREATOR_CONFIG } from "../config";
import "./CreatorProfile.css";

interface CreatorProfileProps {
  contractBalance: string;
  contractOwner: string | null;
  walletAddress: string | null;
  isWithdrawing: boolean;
  onWithdraw: () => void;
}

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 80) % 360;
  return `linear-gradient(135deg, hsl(${h1},60%,45%), hsl(${h2},70%,35%))`;
}

function AvatarDisplay({ url, address, size = 72 }: { url?: string; address: string; size?: number }) {
  if (url) {
    return (
      <img
        src={url}
        alt="Creator avatar"
        className="creator-avatar-img"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="creator-avatar-gen"
      style={{
        width: size,
        height: size,
        background: getAvatarGradient(address),
        fontSize: size * 0.3,
      }}
    >
      {address.slice(2, 4).toUpperCase()}
    </div>
  );
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export function CreatorProfile({
  contractBalance,
  contractOwner,
  walletAddress,
  isWithdrawing,
  onWithdraw,
}: CreatorProfileProps) {
  const isOwner =
    !!walletAddress &&
    !!contractOwner &&
    walletAddress.toLowerCase() === contractOwner;

  const socials = [
    CREATOR_CONFIG.github && { href: CREATOR_CONFIG.github, icon: <Code2 size={16} />, label: "GitHub" },
    CREATOR_CONFIG.twitter && { href: CREATOR_CONFIG.twitter, icon: <MessageCircle size={16} />, label: "Twitter" },
    CREATOR_CONFIG.website && { href: CREATOR_CONFIG.website, icon: <Globe size={16} />, label: "Website" },
  ].filter(Boolean) as { href: string; icon: React.ReactNode; label: string }[];


  return (
    <motion.section
      className="section-sm creator-section"
      id="creator"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={fadeUp}
    >
      <div className="container">
        <div className="creator-card card">
          <div className="creator-card-inner">
            {/* Left: profile info */}
            <div className="creator-profile">
              <AvatarDisplay
                url={CREATOR_CONFIG.avatarUrl}
                address={CONTRACT_ADDRESS || "0x000000"}
                size={72}
              />
              <div className="creator-info">
                <h3 className="creator-name">{CREATOR_CONFIG.name}</h3>
                <p className="creator-bio">{CREATOR_CONFIG.bio}</p>
                {socials.length > 0 && (
                  <div className="creator-socials">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="creator-social-link"
                        title={s.label}
                      >
                        {s.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: balance + actions */}
            <div className="creator-right">
              <div className="creator-balance-card">
                <span className="creator-balance-label">Contract Balance</span>
                <span className="creator-balance-value">
                  <span className="creator-balance-eth">Ξ</span>
                  {parseFloat(contractBalance).toFixed(4)}
                </span>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="creator-balance-link"
                >
                  <ExternalLink size={12} />
                  View contract
                </a>
              </div>

              {isOwner && (
                <motion.button
                  className="btn btn-emerald btn-full creator-withdraw-btn"
                  onClick={onWithdraw}
                  disabled={isWithdrawing || parseFloat(contractBalance) === 0}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isWithdrawing ? (
                    <><span className="btn-spinner" /> Withdrawing…</>
                  ) : (
                    <><ArrowDownToLine size={15} /> Withdraw Funds</>
                  )}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
