import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useWallet } from "./hooks/useWallet";
import { useContract } from "./hooks/useContract";
import { useBalance } from "./hooks/useBalance";
import { useToast } from "./hooks/useToast";

import { ParticlesBg } from "./components/ParticlesBg";
import { ToastContainer } from "./components/Toast";
import { Hero } from "./components/Hero";
import { Analytics } from "./components/Analytics";
import { TipForm } from "./components/TipForm";
import { TransactionStatus } from "./components/TransactionStatus";
import { CreatorProfile } from "./components/CreatorProfile";
import { SupporterWall } from "./components/SupporterWall";
import { LiveActivity } from "./components/LiveActivity";
import { Footer } from "./components/Footer";

import { Wallet, ExternalLink, Code2, ChevronUp } from "lucide-react";
import { CONTRACT_ADDRESS } from "./config";
import "./App.css";

/* ── Floating Navbar ── */
function Navbar({
  isConnected,
  address,
  isLoading,
  onConnect,
}: {
  isConnected: boolean;
  address: string | null;
  isLoading: boolean;
  onConnect: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.nav
      className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}
      role="navigation"
      aria-label="Main"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="navbar-inner">
        {/* Logo */}
        <a href="#hero" className="navbar-logo">
          <svg width="18" height="18" viewBox="0 0 40 60" fill="none" aria-hidden="true">
            <path d="M20 0L40 30L20 42L0 30L20 0Z" fill="rgba(34,197,94,0.3)" stroke="rgba(34,197,94,0.6)" strokeWidth="1.5" />
            <path d="M20 42L40 30L20 60L0 30L20 42Z" fill="rgba(34,197,94,0.15)" stroke="rgba(34,197,94,0.4)" strokeWidth="1.5" />
          </svg>
          <span>The Thank-You Wall</span>
        </a>

        {/* Links */}
        <div className="navbar-links">
          <a href="#hero" className="navbar-link">About</a>
          <a href="#supporter-wall" className="navbar-link">Supporters</a>
          <a
            href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar-link"
          >
            Contract <ExternalLink size={10} />
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="navbar-link"
          >
            <Code2 size={12} /> GitHub
          </a>
        </div>

        {/* Wallet */}
        <div className="navbar-right">
          {isConnected && address ? (
            <div className="navbar-wallet">
              <span className="pulse-dot" style={{ width: 5, height: 5 }} />
              <span className="navbar-addr mono">
                {address.slice(0, 6)}…{address.slice(-4)}
              </span>
            </div>
          ) : (
            <motion.button
              id="navbar-connect-btn"
              className="btn btn-emerald btn-sm btn-pill"
              onClick={onConnect}
              disabled={isLoading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Wallet size={13} />
              {isLoading ? "Connecting…" : "Connect"}
            </motion.button>
          )}
        </div>
      </div>
    </motion.nav>
  );
}

/* ── Scroll to Top ── */
function ScrollToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          className="scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Scroll to top"
        >
          <ChevronUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ── Main App ── */
function App() {
  const { wallet, isLoading, error, hasMetaMask, connect, switchToSepolia } =
    useWallet();

  const {
    tips,
    txStatus,
    txHash,
    txError,
    txEtherscanUrl,
    isLoadingTips,
    contractOwner,
    contractBalance,
    isWithdrawing,
    sendTip,
    resetTx,
    withdraw,
  } = useContract(wallet.address);

  const balance = useBalance(wallet.address);
  const toast = useToast();

  const handleConnect = async () => {
    await connect();
  };

  const handleSendTip = async (amount: string, message: string) => {
    await sendTip(amount, message);
    if (txStatus === "confirmed") {
      toast.success("Tip sent!", "Your tip is now on-chain.");
    }
  };

  const handleWithdraw = async () => {
    await withdraw();
    toast.success("Withdrawn", "Funds transferred to your wallet.");
  };

  return (
    <>
      {/* Living background */}
      <ParticlesBg />

      {/* Toasts */}
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      {/* Transaction overlay */}
      <AnimatePresence>
        {txStatus !== "idle" && (
          <TransactionStatus
            key="tx-status"
            status={txStatus}
            txHash={txHash}
            etherscanUrl={txEtherscanUrl}
            error={txError}
            onReset={resetTx}
          />
        )}
      </AnimatePresence>

      {/* Floating Navbar */}
      <Navbar
        isConnected={wallet.isConnected}
        address={wallet.address}
        isLoading={isLoading}
        onConnect={handleConnect}
      />

      {/* Live Activity Sidebar */}
      <LiveActivity tips={tips} isConnected={wallet.isConnected} />

      <main id="main-content">
        {/* Hero */}
        <Hero
          isConnected={wallet.isConnected}
          isLoading={isLoading}
          onConnect={handleConnect}
        />

        {/* Statistics */}
        <Analytics tips={tips} isLoading={isLoadingTips} />

        {/* Send Tip — Premium Payment Experience */}
        <TipForm
          isConnected={wallet.isConnected}
          isWrongNetwork={wallet.isWrongNetwork}
          txStatus={txStatus}
          walletBalance={balance}
          wallet={wallet}
          hasMetaMask={hasMetaMask}
          error={error}
          onSendTip={handleSendTip}
          onConnect={handleConnect}
          onSwitchNetwork={switchToSepolia}
        />

        {/* Owner Panel */}
        <CreatorProfile
          contractBalance={contractBalance}
          contractOwner={contractOwner}
          walletAddress={wallet.address}
          isWithdrawing={isWithdrawing}
          tips={tips}
          onWithdraw={handleWithdraw}
        />

        {/* Supporters */}
        <SupporterWall
          tips={tips}
          isLoading={isLoadingTips}
          isConnected={wallet.isConnected}
        />
      </main>

      <Footer />

      {/* Scroll to top */}
      <ScrollToTop />

      {/* Mobile sticky tip button */}
      {wallet.isConnected && (
        <a href="#tip-section" className="mobile-sticky-tip btn btn-emerald btn-pill">
          Send a Tip
        </a>
      )}
    </>
  );
}

export default App;
