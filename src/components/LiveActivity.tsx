import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, X, ArrowUpRight, Zap } from "lucide-react";
import type { Tip } from "../types";
import "./LiveActivity.css";

interface LiveActivityProps {
  tips: Tip[];
  isConnected: boolean;
}

interface ActivityItem {
  id: string;
  type: "tip";
  sender: string;
  amount: string;
  timestamp: number;
}

function truncate(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function timeAgo(ts: number): string {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function LiveActivity({ tips, isConnected }: LiveActivityProps) {
  const [isOpen, setIsOpen] = useState(true);

  const activities: ActivityItem[] = useMemo(() => {
    return tips.slice(0, 6).map((t) => ({
      id: t.txHash,
      type: "tip" as const,
      sender: t.sender,
      amount: t.amount,
      timestamp: t.timestamp,
    }));
  }, [tips]);

  // Auto-close on mobile
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1200px)");
    if (mq.matches) setIsOpen(false);
    const handler = (e: MediaQueryListEvent) => { if (e.matches) setIsOpen(false); };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (!isConnected || activities.length === 0) return null;

  return (
    <>
      {/* Toggle button */}
      {!isOpen && (
        <motion.button
          className="la-toggle"
          onClick={() => setIsOpen(true)}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Show live activity"
        >
          <Activity size={16} />
          <span className="la-toggle-dot" />
        </motion.button>
      )}

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            className="la-sidebar"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="la-header">
              <div className="la-header-left">
                <Activity size={14} />
                <span>Live Activity</span>
                <span className="pulse-dot" style={{ width: 5, height: 5 }} />
              </div>
              <button className="la-close" onClick={() => setIsOpen(false)} aria-label="Close activity">
                <X size={14} />
              </button>
            </div>

            <div className="la-list">
              <AnimatePresence mode="popLayout">
                {activities.map((item) => (
                  <motion.div
                    key={item.id}
                    className="la-item"
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    layout
                  >
                    <div className="la-item-icon">
                      <Zap size={11} />
                    </div>
                    <div className="la-item-body">
                      <span className="la-item-text">
                        <span className="mono la-item-addr">{truncate(item.sender)}</span>
                        {" "}sent{" "}
                        <span className="la-item-amount">Ξ {parseFloat(item.amount).toFixed(4)}</span>
                      </span>
                      <span className="la-item-time">{timeAgo(item.timestamp)}</span>
                    </div>
                    <ArrowUpRight size={11} className="la-item-arrow" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
