import { useMemo, useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Variants } from "framer-motion";
import { useEffect, useState } from "react";
import { TrendingUp, Users, Zap, Hash } from "lucide-react";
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

function AnimatedNumber({ target, decimals = 0, prefix = "" }: { target: number; decimals?: number; prefix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!inView || target === 0) return;
    const duration = 1600;
    const steps = 80;
    const stepMs = duration / steps;
    let current = 0;
    const inc = target / steps;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(current);
      }
    }, stepMs);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}{decimals > 0 ? val.toFixed(decimals) : Math.floor(val).toLocaleString()}
    </span>
  );
}

const statConfig = (data: AnalyticsData) => [
  {
    icon: <TrendingUp size={18} />,
    label: "Total ETH",
    value: <AnimatedNumber target={parseFloat(data.totalSupport)} decimals={4} prefix="Ξ " />,
    accent: "emerald" as const,
  },
  {
    icon: <Users size={18} />,
    label: "Supporters",
    value: <AnimatedNumber target={data.totalSupporters} />,
    accent: "gold" as const,
  },
  {
    icon: <Zap size={18} />,
    label: "Total Tips",
    value: <AnimatedNumber target={data.totalTransactions} />,
    accent: "emerald" as const,
  },
  {
    icon: <Hash size={18} />,
    label: "Transactions",
    value: <AnimatedNumber target={data.totalTransactions} />,
    accent: "gold" as const,
  },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

interface AnalyticsProps {
  tips: Tip[];
  isLoading: boolean;
}

export function Analytics({ tips, isLoading }: AnalyticsProps) {
  const data = useMemo(() => computeAnalytics(tips), [tips]);
  const stats = useMemo(() => statConfig(data), [data]);

  return (
    <section className="section-sm analytics-section" id="analytics">
      <div className="container">
        <div className="analytics-grid">
          {stats.map((stat, i) =>
            isLoading ? (
              <div key={i} className="analytics-card skeleton" style={{ height: 130 }} />
            ) : (
              <motion.div
                key={stat.label}
                className={`analytics-card analytics-card--${stat.accent}`}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="analytics-card-icon">
                  {stat.icon}
                </div>
                <div className="analytics-card-body">
                  <span className="analytics-label">{stat.label}</span>
                  <span className="analytics-value">{stat.value}</span>
                </div>
              </motion.div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
