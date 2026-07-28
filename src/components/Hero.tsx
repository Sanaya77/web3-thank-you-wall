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

/** Animated geometric illustration — floating rings, diamonds, spheres */
function HeroIllustration() {
  return (
    <div className="hero-illust" aria-hidden="true">
      {/* Outer ring */}
      <motion.div
        className="hero-ring hero-ring-outer"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      {/* Mid ring */}
      <motion.div
        className="hero-ring hero-ring-mid"
        animate={{ rotate: -360 }}
        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
      />
      {/* Inner ring */}
      <motion.div
        className="hero-ring hero-ring-inner"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />

      {/* Floating ETH diamond 1 */}
      <motion.div
        className="hero-diamond hero-diamond-1"
        animate={{ y: [-8, 8, -8], rotate: [0, 15, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 40 60" fill="none" width="32" height="48">
          <path d="M20 0L40 30L20 42L0 30L20 0Z" fill="rgba(34,197,94,0.15)" stroke="rgba(34,197,94,0.4)" strokeWidth="1" />
          <path d="M20 42L40 30L20 60L0 30L20 42Z" fill="rgba(34,197,94,0.08)" stroke="rgba(34,197,94,0.25)" strokeWidth="1" />
          <line x1="0" y1="30" x2="40" y2="30" stroke="rgba(34,197,94,0.2)" strokeWidth="0.5" />
        </svg>
      </motion.div>

      {/* Floating ETH diamond 2 */}
      <motion.div
        className="hero-diamond hero-diamond-2"
        animate={{ y: [6, -10, 6], rotate: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
      >
        <svg viewBox="0 0 40 60" fill="none" width="24" height="36">
          <path d="M20 0L40 30L20 42L0 30L20 0Z" fill="rgba(200,169,106,0.12)" stroke="rgba(200,169,106,0.35)" strokeWidth="1" />
          <path d="M20 42L40 30L20 60L0 30L20 42Z" fill="rgba(200,169,106,0.06)" stroke="rgba(200,169,106,0.2)" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* Floating ETH diamond 3 */}
      <motion.div
        className="hero-diamond hero-diamond-3"
        animate={{ y: [-6, 12, -6], rotate: [5, -5, 5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      >
        <svg viewBox="0 0 40 60" fill="none" width="20" height="30">
          <path d="M20 0L40 30L20 42L0 30L20 0Z" fill="rgba(34,197,94,0.1)" stroke="rgba(34,197,94,0.3)" strokeWidth="1" />
          <path d="M20 42L40 30L20 60L0 30L20 42Z" fill="rgba(34,197,94,0.05)" stroke="rgba(34,197,94,0.15)" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* Glass sphere 1 */}
      <motion.div
        className="hero-sphere hero-sphere-1"
        animate={{ y: [-5, 10, -5], x: [-3, 5, -3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Glass sphere 2 */}
      <motion.div
        className="hero-sphere hero-sphere-2"
        animate={{ y: [8, -6, 8], x: [4, -4, 4] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      {/* Glow center */}
      <div className="hero-glow" />
    </div>
  );
}

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export function Hero({ isConnected, isLoading, onConnect }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -50]);

  return (
    <section className="hero" id="hero" ref={ref}>
      <motion.div
        className="hero-inner container"
        style={{ opacity, y }}
        variants={container}
        initial="hidden"
        animate="visible"
      >
        {/* Text side */}
        <div className="hero-text">
          <motion.div variants={item}>
            <span className="badge badge-emerald hero-eyebrow">
              <span className="pulse-dot" style={{ width: 6, height: 6 }} />
              Live on Sepolia Testnet
            </span>
          </motion.div>

          <motion.h1 className="hero-headline" variants={item}>
            Support Creators.
            <br />
            Leave a Lasting{" "}
            <span className="hero-highlight">Thank You.</span>
          </motion.h1>

          <motion.p className="hero-sub" variants={item}>
            A decentralized appreciation wall where every contribution
            lives forever on-chain.
          </motion.p>

          <motion.div className="hero-cta" variants={item}>
            {!isConnected ? (
              <motion.button
                id="hero-send-btn"
                className="btn btn-emerald btn-xl btn-pill"
                onClick={onConnect}
                disabled={isLoading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {isLoading ? (
                  <><span className="btn-spinner" /> Connecting…</>
                ) : (
                  <>Send a Tip <ArrowRight size={16} /></>
                )}
              </motion.button>
            ) : (
              <motion.a
                href="#tip-section"
                className="btn btn-emerald btn-xl btn-pill"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                Send a Tip <ArrowRight size={16} />
              </motion.a>
            )}
            <motion.a
              href="#supporter-wall"
              className="btn btn-ghost btn-xl btn-pill"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              View Supporters
            </motion.a>
          </motion.div>
        </div>

        {/* Illustration side */}
        <motion.div className="hero-visual" variants={item}>
          <HeroIllustration />
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="hero-scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
      >
        <a href="#analytics" aria-label="Scroll down">
          <ChevronDown size={20} />
        </a>
      </motion.div>
    </section>
  );
}
