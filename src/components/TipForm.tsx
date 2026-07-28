import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  MessageSquare,
  Wallet,
  Copy,
  Check,
  AlertTriangle,
  RefreshCw,
  Shield,
  Fuel,
} from "lucide-react";
import type { TxStatus, WalletState } from "../types";
import { CREATOR_CONFIG, CONTRACT_ADDRESS } from "../config";
import "./TipForm.css";

const MAX_MESSAGE = 200;
const PRESETS = ["0.001", "0.005", "0.01"];

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 80) % 360;
  return `linear-gradient(135deg, hsl(${h1},55%,42%), hsl(${h2},65%,32%))`;
}

function truncAddr(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

interface TipFormProps {
  isConnected: boolean;
  isWrongNetwork: boolean;
  txStatus: TxStatus;
  walletBalance: string | null;
  wallet: WalletState;
  hasMetaMask: boolean;
  error: string | null;
  onSendTip: (amount: string, message: string) => Promise<void>;
  onConnect: () => void;
  onSwitchNetwork: () => void;
}

export function TipForm({
  isConnected,
  isWrongNetwork,
  txStatus,
  walletBalance,
  wallet,
  hasMetaMask,
  error,
  onSendTip,
  onConnect,
  onSwitchNetwork,
}: TipFormProps) {
  const [amount, setAmount] = useState("");
  const [customMode, setCustomMode] = useState(false);
  const [message, setMessage] = useState("");
  const [amountErr, setAmountErr] = useState("");
  const [copied, setCopied] = useState(false);

  const isBusy = txStatus === "waiting" || txStatus === "pending";
  const canSubmit = isConnected && !isWrongNetwork && !isBusy;

  const validate = useCallback((val: string) => {
    if (!val || isNaN(Number(val)) || Number(val) <= 0) {
      setAmountErr("Enter an amount greater than 0");
      return false;
    }
    setAmountErr("");
    return true;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(amount)) return;
    await onSendTip(amount, message);
  };

  const selectPreset = (p: string) => {
    setAmount(p);
    setCustomMode(false);
    setAmountErr("");
  };

  const copyAddress = () => {
    if (!wallet.address) return;
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const avatarStyle = CONTRACT_ADDRESS
    ? { background: getAvatarGradient(CONTRACT_ADDRESS) }
    : { background: "linear-gradient(135deg, #22C55E, #10B981)" };

  return (
    <section className="section tip-section" id="tip-section">
      <div className="container">
        <div className="section-header">
          <p className="section-eyebrow">Send a Tip</p>
          <h2>Support the Creator</h2>
        </div>

        <div className="tip-layout">
          {/* ── LEFT: Payment Form ── */}
          <motion.div
            className="tip-form-panel card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            id="tip-form"
          >
            <form onSubmit={handleSubmit} className="tf-body" noValidate>
              {/* Amount selection */}
              <div className="tf-field">
                <label className="form-label">ETH Amount</label>
                <div className="tf-presets">
                  {PRESETS.map((p) => (
                    <motion.button
                      key={p}
                      type="button"
                      className={`tf-chip ${amount === p && !customMode ? "tf-chip--active" : ""}`}
                      onClick={() => selectPreset(p)}
                      disabled={!canSubmit}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      {p}
                    </motion.button>
                  ))}
                  <motion.button
                    type="button"
                    className={`tf-chip ${customMode ? "tf-chip--active" : ""}`}
                    onClick={() => {
                      setCustomMode(true);
                      setAmount("");
                    }}
                    disabled={!canSubmit}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    Custom
                  </motion.button>
                </div>

                {/* Custom amount */}
                <AnimatePresence>
                  {customMode && (
                    <motion.div
                      className="tf-amount-wrap"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="tf-eth-sym">Ξ</span>
                      <input
                        id="tip-amount"
                        type="number"
                        className={`form-input tf-amount-input ${amountErr ? "tf-input-err" : ""}`}
                        placeholder="0.00"
                        min="0.000001"
                        step="any"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          if (amountErr) validate(e.target.value);
                        }}
                        onBlur={() => amount && validate(amount)}
                        disabled={!canSubmit}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                {amountErr && <p className="tf-err">{amountErr}</p>}
              </div>

              {/* Message */}
              <div className="tf-field">
                <label className="form-label">
                  <MessageSquare size={12} />
                  Message <span className="tf-optional">(optional)</span>
                </label>
                <textarea
                  id="tip-message"
                  className="form-textarea"
                  placeholder="Leave a message for the creator…"
                  maxLength={MAX_MESSAGE}
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={!canSubmit}
                />
                <span className={`tf-char-count ${message.length >= MAX_MESSAGE ? "tf-char-over" : ""}`}>
                  {message.length}/{MAX_MESSAGE}
                </span>
              </div>

              {/* Notices */}
              <AnimatePresence>
                {!isConnected && (
                  <motion.div
                    className="tf-notice"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Wallet size={14} />
                    <span>Connect your wallet to send a tip.</span>
                  </motion.div>
                )}
                {isConnected && isWrongNetwork && (
                  <motion.div
                    className="tf-notice tf-notice--warn"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <AlertTriangle size={14} />
                    <span>Switch to Sepolia Testnet to send tips.</span>
                    <button type="button" className="btn btn-sm tf-switch-btn" onClick={onSwitchNetwork}>
                      <RefreshCw size={12} /> Switch
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              {isConnected ? (
                <motion.button
                  id="send-tip-btn"
                  type="submit"
                  className="btn btn-emerald btn-full btn-lg tf-send-btn"
                  disabled={!canSubmit || !amount}
                  whileHover={canSubmit && amount ? { scale: 1.015 } : {}}
                  whileTap={canSubmit && amount ? { scale: 0.985 } : {}}
                >
                  {isBusy ? (
                    <>
                      <span className="btn-spinner" />
                      {txStatus === "waiting" ? "Confirm in MetaMask…" : "Processing…"}
                    </>
                  ) : (
                    <><Send size={15} /> Send Tip</>
                  )}
                </motion.button>
              ) : (
                <motion.button
                  id="wallet-connect-btn"
                  type="button"
                  className="btn btn-emerald btn-full btn-lg"
                  onClick={onConnect}
                  disabled={!hasMetaMask}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                >
                  {!hasMetaMask ? "Install MetaMask" : "Connect Wallet"}
                </motion.button>
              )}
              {error && <p className="tf-err" style={{ textAlign: "center" }}>{error}</p>}
            </form>
          </motion.div>

          {/* ── RIGHT: Creator Profile Panel ── */}
          <motion.div
            className="tip-info-panel"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Creator card */}
            <div className="tip-creator card">
              <div className="tip-creator-top">
                <div className="tip-creator-avatar" style={avatarStyle}>
                  {CREATOR_CONFIG.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="tip-creator-info">
                  <h3 className="tip-creator-name">{CREATOR_CONFIG.name}</h3>
                  <span className="tip-creator-addr mono">
                    {CONTRACT_ADDRESS ? truncAddr(CONTRACT_ADDRESS) : "—"}
                  </span>
                </div>
              </div>
              <p className="tip-creator-bio">{CREATOR_CONFIG.bio}</p>
            </div>

            {/* Wallet info */}
            {isConnected && wallet.address && (
              <div className="tip-wallet card">
                <div className="tip-wallet-header">
                  <Wallet size={14} />
                  <span>Your Wallet</span>
                  <span className="badge badge-emerald" style={{ marginLeft: "auto" }}>
                    <span className="pulse-dot" style={{ width: 5, height: 5 }} /> Connected
                  </span>
                </div>
                <div className="tip-wallet-body">
                  <div className="tip-wallet-row">
                    <span className="tip-wallet-label">Address</span>
                    <span className="tip-wallet-value mono">
                      {truncAddr(wallet.address)}
                      <button className="tip-copy-btn" onClick={copyAddress} aria-label="Copy address">
                        {copied ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </span>
                  </div>
                  <div className="tip-wallet-row">
                    <span className="tip-wallet-label">Balance</span>
                    <span className="tip-wallet-value">
                      {walletBalance !== null
                        ? `Ξ ${parseFloat(walletBalance).toFixed(4)}`
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Network + Gas */}
            <div className="tip-meta card">
              <div className="tip-meta-row">
                <Shield size={13} />
                <span className="tip-meta-label">Network</span>
                <span className="badge badge-emerald" style={{ marginLeft: "auto" }}>Sepolia</span>
              </div>
              <div className="tip-meta-divider" />
              <div className="tip-meta-row">
                <Fuel size={13} />
                <span className="tip-meta-label">Est. gas fee</span>
                <span className="tip-meta-value">&lt;0.001 ETH</span>
              </div>
            </div>

            {/* Animated ETH diamond */}
            <div className="tip-eth-visual" aria-hidden="true">
              <motion.svg
                viewBox="0 0 80 120"
                fill="none"
                width="60"
                height="90"
                animate={{ y: [-4, 4, -4], rotate: [0, 3, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <path d="M40 0L80 60L40 84L0 60L40 0Z" fill="rgba(34,197,94,0.08)" stroke="rgba(34,197,94,0.25)" strokeWidth="1" />
                <path d="M40 84L80 60L40 120L0 60L40 84Z" fill="rgba(34,197,94,0.04)" stroke="rgba(34,197,94,0.15)" strokeWidth="1" />
                <line x1="0" y1="60" x2="80" y2="60" stroke="rgba(34,197,94,0.12)" strokeWidth="0.5" />
              </motion.svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
