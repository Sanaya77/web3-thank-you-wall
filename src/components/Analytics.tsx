import { useMemo, useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Variants } from "framer-motion";
import { useEffect, useState } from "react";
import { TrendingUp, Users, Zap, Award } from "lucide-react";
import type { Tip, AnalyticsData } from "../types";
import "./Analytics.css";

function computeAnalytics(tips: Tip[]): AnalyticsData {
  const total = tips.reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);
  const uniqueSenders = new Set(tips.map((t) => t.sender)).size;

  const senderTotals: Record<string, number> = {};
  tips.forEach((t) => {
    senderTotals[t.sender] = (senderTotals[t.sender] || 0) + parseFloat(t.amount || "0");
  });

  const topEntry = Object.entries(senderTotals).sort(([, a], [, b]) => b - a)[0];

  return {
    totalSupport: total.toFixed(4),
    totalSupporters: uniqueSenders,
    totalTransactions: tips.length,
    topSupporter: topEntry
      ? { address: topEntry[0], amount: topEntry[1].toFixed(4) }
      : null,
  };
}

function AnimatedNumber({ target, decimals = 0 }: { target: number; decimals?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!inView || target === 0) return;
    let start = 0;
    const steps = 60;
    const inc = target / steps;
    const timer = setInterval(() => {
      start += inc;
      if (start >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(start);
      }
    }, 1400 / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {decimals > 0 ? val.toFixed(decimals) : Math.floor(val).toLocaleString()}
    </span>
  );
}

const cards = (data: AnalyticsData) => [
  {
    icon: <TrendingUp size={18} />,
    label: "Total Support",
    value: <><AnimatedNumber target={parseFloat(data.totalSupport)} decimals={4} /> ETH</>,
    sub: "Sent to creator",
    color: "emerald",
  },
  {
    icon: <Users size={18} />,
    label: "Supporters",
    value: <AnimatedNumber target={data.totalSupporters} />,
    sub: "Unique wallets",
    color: "ivory",
  },
  {
    icon: <Zap size={18} />,
    label: "Transactions",
    value: <AnimatedNumber target={data.totalTransactions} />,
    sub: "On-chain tips",
    color: "gold",
  },
  {
    icon: <Award size={18} />,
    label: "Top Supporter",
    value: data.topSupporter
      ? <span className="mono" style={{ fontSize: "1.2rem" }}>
          {data.topSupporter.address.slice(0, 6)}…{data.topSupporter.address.slice(-4)}
        </span>
      : <span style={{ opacity: 0.35 }}>—</span>,
    sub: data.topSupporter ? `${data.topSupporter.amount} ETH total` : "No tips yet",
    color: "slate",
  },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" },
  }),
};

interface AnalyticsProps {
  tips: Tip[];
  isLoading: boolean;
}

export function Analytics({ tips, isLoading }: AnalyticsProps) {
  const data = useMemo(() => computeAnalytics(tips), [tips]);
  const statCards = useMemo(() => cards(data), [data]);

  return (
    <section className="section-sm analytics-section" id="analytics">
      <div className="container">
        <div className="analytics-grid">
          {statCards.map((card, i) =>
            isLoading ? (
              <div key={i} className="analytics-card skeleton" style={{ height: 120 }} />
            ) : (
              <motion.div
                key={card.label}
                className={`analytics-card analytics-card-${card.color}`}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                variants={fadeUp}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <div className="analytics-card-top">
                  <span className="analytics-icon">{card.icon}</span>
                  <span className="analytics-label">{card.label}</span>
                </div>
                <div className="analytics-value">{card.value}</div>
                <p className="analytics-sub">{card.sub}</p>
              </motion.div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
