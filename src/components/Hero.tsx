import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Variants } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import "./Hero.css";

interface HeroProps {
  isConnected: boolean;
  isLoading: boolean;
  onConnect: () => void;
}

/** Subtle rotating geometric decoration */
function HeroGeo() {
  return (
    <div className="hero-geo" aria-hidden="true">
      <svg viewBox="0 0 480 480" className="hero-geo-svg" fill="none">
        {/* Outer ring */}
        <circle cx="240" cy="240" r="220" stroke="rgba(22,199,132,0.08)" strokeWidth="1" />
        {/* Mid ring */}
        <circle cx="240" cy="240" r="170" stroke="rgba(212,175,55,0.07)" strokeWidth="1" />
        {/* Inner ring */}
        <circle cx="240" cy="240" r="110" stroke="rgba(22,199,132,0.12)" strokeWidth="1" />
        {/* Equatorial ellipse */}
        <ellipse cx="240" cy="240" rx="220" ry="78" stroke="rgba(22,199,132,0.07)" strokeWidth="1" />
        {/* Tilted ellipses for 3-D sphere feel */}
        <ellipse cx="240" cy="240" rx="220" ry="78" stroke="rgba(22,199,132,0.06)" strokeWidth="1"
          transform="rotate(60 240 240)" />
        <ellipse cx="240" cy="240" rx="220" ry="78" stroke="rgba(22,199,132,0.06)" strokeWidth="1"
          transform="rotate(-60 240 240)" />
        {/* Centre dot */}
        <circle cx="240" cy="240" r="4" fill="rgba(22,199,132,0.4)" />
        <circle cx="240" cy="240" r="12" stroke="rgba(22,199,132,0.15)" strokeWidth="1" />
        {/* Tick marks */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 240 + 215 * Math.cos(rad);
          const y1 = 240 + 215 * Math.sin(rad);
          const x2 = 240 + 224 * Math.cos(rad);
          const y2 = 240 + 224 * Math.sin(rad);
          return (
            <line
              key={deg}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(22,199,132,0.2)"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
}


const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" } },
};

export function Hero({ isConnected, isLoading, onConnect }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -40]);

  return (
    <section className="hero" id="hero" ref={ref}>
      <HeroGeo />

      <motion.div
        className="hero-inner container"
        style={{ opacity, y }}
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={item}>
          <span className="badge badge-emerald hero-eyebrow">
            <span className="pulse-dot" />
            Live on Sepolia Testnet
          </span>
        </motion.div>

        <motion.h1 className="hero-headline" variants={item}>
          Support{" "}
          <span className="hero-highlight">Creators.</span>
          <br />
          Leave Your Mark.
        </motion.h1>

        <motion.p className="hero-sub" variants={item}>
          Every tip is permanently written on the Ethereum blockchain —<br className="hero-br" />
          no platforms, no fees, no intermediaries.
        </motion.p>

        <motion.div className="hero-cta" variants={item}>
          {!isConnected ? (
            <motion.button
              id="hero-send-btn"
              className="btn btn-emerald btn-xl"
              onClick={onConnect}
              disabled={isLoading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {isLoading ? (
                <><span className="btn-spinner" style={{ borderColor: "rgba(0,0,0,0.15)", borderTopColor: "#09090B" }} /> Connecting…</>
              ) : (
                <>Send a Tip <ArrowRight size={16} /></>
              )}
            </motion.button>
          ) : (
            <motion.a
              href="#tip-form"
              className="btn btn-emerald btn-xl"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Send a Tip <ArrowRight size={16} />
            </motion.a>
          )}
          <motion.a
            href="#supporter-wall"
            className="btn btn-ghost btn-xl"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Explore Supporters
          </motion.a>
        </motion.div>

        <motion.div variants={item}>
          <a href="#analytics" className="hero-scroll-cue">
            <ChevronDown size={18} />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
