import "./App.css";
import { AnimatePresence } from "framer-motion";
import { useWallet } from "./hooks/useWallet";
import { useContract } from "./hooks/useContract";
import { useBalance } from "./hooks/useBalance";
import { useToast } from "./hooks/useToast";

import { ParticlesBg } from "./components/ParticlesBg";
import { ToastContainer } from "./components/Toast";
import { Hero } from "./components/Hero";
import { Analytics } from "./components/Analytics";
import { WalletCard } from "./components/WalletCard";
import { TipForm } from "./components/TipForm";
import { TransactionStatus } from "./components/TransactionStatus";
import { CreatorProfile } from "./components/CreatorProfile";
import { SupporterWall } from "./components/SupporterWall";
import { Footer } from "./components/Footer";

function App() {
  const { wallet, isLoading, error, hasMetaMask, connect, switchToSepolia } = useWallet();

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

  // Toast wiring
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
      {/* Background */}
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

      {/* Navbar */}
      <nav className="navbar" role="navigation" aria-label="Main">
        <div className="container navbar-inner">
          <span className="navbar-logo">The Thank-You Wall</span>
          <div className="navbar-right">
            {wallet.isConnected ? (
              <div className="navbar-wallet">
                <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                <span className="navbar-addr mono">
                  {wallet.address!.slice(0, 6)}…{wallet.address!.slice(-4)}
                </span>
              </div>
            ) : (
              <button
                id="navbar-connect-btn"
                className="btn btn-emerald btn-sm"
                onClick={handleConnect}
                disabled={isLoading}
              >
                {isLoading ? "Connecting…" : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </nav>

      <main id="main-content">
        <Hero
          isConnected={wallet.isConnected}
          isLoading={isLoading}
          onConnect={handleConnect}
        />

        {/* Analytics */}
        <Analytics tips={tips} isLoading={isLoadingTips} />

        {/* Wallet + Tip section */}
        <section className="section tip-section" id="tip-section">
          <div className="container">
            <div className="tip-grid">
              <WalletCard
                wallet={wallet}
                isLoading={isLoading}
                error={error}
                hasMetaMask={hasMetaMask}
                balance={balance}
                onConnect={handleConnect}
                onSwitchNetwork={switchToSepolia}
              />
              <TipForm
                isConnected={wallet.isConnected}
                isWrongNetwork={wallet.isWrongNetwork}
                txStatus={txStatus}
                walletBalance={balance}
                onSendTip={handleSendTip}
              />
            </div>
          </div>
        </section>

        {/* Creator */}
        <CreatorProfile
          contractBalance={contractBalance}
          contractOwner={contractOwner}
          walletAddress={wallet.address}
          isWithdrawing={isWithdrawing}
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
    </>
  );
}

export default App;
