import { useMemo, useRef, useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, MessageSquare, ShieldCheck } from "lucide-react";
import type { Tip } from "../types";
import { ETHERSCAN_BASE } from "../config";
import "./SupporterWall.css";

const PAGE_SIZE = 8;

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 70) % 360;
  return `linear-gradient(135deg, hsl(${h1},50%,40%), hsl(${h2},60%,30%))`;
}

function truncate(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function relativeTime(ts: number): string {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(ts * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function SupporterCard({ tip, index }: { tip: Tip; index: number }) {
  const gradient = useMemo(() => getAvatarGradient(tip.sender), [tip.sender]);
  const [hovered, setHovered] = useState(false);

  // Subtle tilt calculation
  const tiltDeg = useMemo(() => {
    const seed = parseInt(tip.sender.slice(2, 6), 16);
    return ((seed % 5) - 2) * 0.5; // -1 to 1 degree base tilt
  }, [tip.sender]);

  return (
    <motion.article
      className="sw-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
      animate={{
        rotateY: hovered ? 3 : tiltDeg,
        rotateX: hovered ? -2 : 0,
        y: hovered ? -6 : 0,
        scale: hovered ? 1.02 : 1,
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{ transformPerspective: 800 }}
    >
      {/* Header */}
      <div className="sw-card-header">
        <a
          href={`https://sepolia.etherscan.io/address/${tip.sender}`}
          target="_blank"
          rel="noopener noreferrer"
          className="sw-avatar"
          style={{ background: gradient }}
          title={tip.sender}
        >
          {tip.sender.slice(2, 4).toUpperCase()}
        </a>
        <div className="sw-identity">
          <a
            href={`https://sepolia.etherscan.io/address/${tip.sender}`}
            target="_blank"
            rel="noopener noreferrer"
            className="sw-address mono"
          >
            {truncate(tip.sender)}
          </a>
          <span className="sw-time">{relativeTime(tip.timestamp)}</span>
        </div>
        <div className="sw-amount">
          <span className="sw-amount-sym">Ξ</span>
          {parseFloat(tip.amount).toFixed(4)}
        </div>
      </div>

      {/* Message */}
      {tip.message && (
        <div className="sw-message">
          <MessageSquare size={12} className="sw-msg-icon" />
          <p className="sw-msg-text">"{tip.message}"</p>
        </div>
      )}

      {/* Footer */}
      <div className="sw-footer">
        <span className="badge badge-emerald sw-badge">
          <ShieldCheck size={10} />
          Verified On-chain
        </span>
        <a
          href={`${ETHERSCAN_BASE}${tip.txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="sw-tx-link"
          title="View on Etherscan"
        >
          <ExternalLink size={12} />
        </a>
      </div>
    </motion.article>
  );
}

function SkeletonCard() {
  return (
    <div className="sw-card sw-skeleton">
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <div className="skeleton" style={{ height: 12, width: "55%", borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 10, width: "35%", borderRadius: 6 }} />
        </div>
      </div>
    </div>
  );
}

interface SupporterWallProps {
  tips: Tip[];
  isLoading: boolean;
  isConnected: boolean;
}

export function SupporterWall({ tips, isLoading, isConnected }: SupporterWallProps) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Infinite scroll with IntersectionObserver
  const load = useCallback(() => {
    setVisible((v) => Math.min(v + PAGE_SIZE, tips.length));
  }, [tips.length]);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) load(); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [load]);

  // Reset pagination when tips changes
  useEffect(() => { setVisible(PAGE_SIZE); }, [tips.length]);

  const visibleTips = tips.slice(0, visible);

  return (
    <section className="section" id="supporter-wall">
      <div className="container">
        {/* Header */}
        <div className="sw-header">
          <div>
            <p className="section-eyebrow">Community</p>
            <h2 className="sw-title">Supporter Wall</h2>
            <p className="sw-sub">Read directly from the blockchain — no backend, no databases.</p>
          </div>
          {!isLoading && tips.length > 0 && (
            <span className="badge badge-slate">
              {tips.length} {tips.length === 1 ? "tip" : "tips"}
            </span>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="sw-grid">
            {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Not connected */}
        {!isLoading && !isConnected && (
          <div className="sw-empty">
            <p className="sw-empty-title">Connect wallet to load supporters</p>
            <p className="sw-empty-desc">The supporter feed is loaded live from the blockchain.</p>
          </div>
        )}

        {/* No tips yet */}
        {!isLoading && isConnected && tips.length === 0 && (
          <div className="sw-empty">
            <p className="sw-empty-title">No tips yet</p>
            <p className="sw-empty-desc">Be the first to support — send a tip above.</p>
          </div>
        )}

        {/* Grid */}
        {!isLoading && visibleTips.length > 0 && (
          <>
            <div className="sw-grid">
              {visibleTips.map((tip, i) => (
                <SupporterCard key={`${tip.txHash}-${i}`} tip={tip} index={i} />
              ))}
            </div>

            {/* Infinite scroll sentinel */}
            {visible < tips.length && (
              <div ref={loaderRef} className="sw-sentinel">
                <div className="skeleton" style={{ height: 2, width: 48, borderRadius: 4, margin: "32px auto" }} />
              </div>
            )}

            {visible >= tips.length && tips.length > PAGE_SIZE && (
              <p className="sw-all-loaded">All {tips.length} tips loaded</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
