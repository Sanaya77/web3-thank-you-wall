import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare } from "lucide-react";
import type { TxStatus } from "../types";
import { CREATOR_CONFIG, CONTRACT_ADDRESS } from "../config";
import "./TipForm.css";

const MAX_MESSAGE = 200;
const PRESETS = ["0.001", "0.005", "0.01", "0.05"];

function getAvatarGradient(address: string): string {
  const h1 = parseInt(address.slice(2, 6), 16) % 360;
  const h2 = (h1 + 80) % 360;
  return `linear-gradient(135deg, hsl(${h1},60%,45%), hsl(${h2},70%,35%))`;
}

interface TipFormProps {
  isConnected: boolean;
  isWrongNetwork: boolean;
  txStatus: TxStatus;
  walletBalance: string | null;
  onSendTip: (amount: string, message: string) => Promise<void>;
}

export function TipForm({
  isConnected,
  isWrongNetwork,
  txStatus,
  walletBalance,
  onSendTip,
}: TipFormProps) {
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [amountErr, setAmountErr] = useState("");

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

  const avatarStyle = CONTRACT_ADDRESS
    ? { background: getAvatarGradient(CONTRACT_ADDRESS) }
    : { background: "linear-gradient(135deg, #16C784, #0a8a5b)" };

  return (
    <motion.div
      className="tip-form-card card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      id="tip-form"
    >
      {/* Creator header */}
      <div className="tf-creator-header">
        <div className="tf-creator-avatar" style={avatarStyle}>
          {CREATOR_CONFIG.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="tf-creator-label">Supporting</p>
          <p className="tf-creator-name">{CREATOR_CONFIG.name}</p>
        </div>
      </div>

      <div className="tf-divider" />

      {/* Notices */}
      <AnimatePresence>
        {!isConnected && (
          <motion.div
            className="tf-notice"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            Connect your wallet to send a tip.
          </motion.div>
        )}
        {isConnected && isWrongNetwork && (
          <motion.div
            className="tf-notice tf-notice-warn"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            Switch to Sepolia Testnet to send tips.
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="tf-body" noValidate>
        {/* Amount presets */}
        <div className="tf-field">
          <label className="form-label">ETH Amount</label>
          <div className="tf-presets">
            {PRESETS.map((p) => (
              <motion.button
                key={p}
                type="button"
                className={`tf-chip ${amount === p ? "tf-chip-active" : ""}`}
                onClick={() => { setAmount(p); setAmountErr(""); }}
                disabled={!canSubmit}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                {p} ETH
              </motion.button>
            ))}
          </div>
          {/* Custom amount input */}
          <div className="tf-amount-wrap">
            <span className="tf-eth-sym">Ξ</span>
            <input
              id="tip-amount"
              type="number"
              className={`form-input tf-amount-input ${amountErr ? "tf-input-err" : ""}`}
              placeholder="0.00"
              min="0.000001"
              step="any"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); if (amountErr) validate(e.target.value); }}
              onBlur={() => amount && validate(amount)}
              disabled={!canSubmit}
            />
          </div>
          {amountErr && <p className="tf-err">{amountErr}</p>}
        </div>

        {/* Message */}
        <div className="tf-field">
          <label className="form-label">
            <MessageSquare size={12} style={{ display: "inline", marginRight: 6 }} />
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

        {/* Meta row */}
        <div className="tf-meta">
          <div className="tf-meta-row">
            <span className="tf-meta-label">Est. network fee</span>
            <span className="tf-meta-value">&lt;0.001 ETH</span>
          </div>
          {walletBalance !== null && (
            <div className="tf-meta-row">
              <span className="tf-meta-label">Your balance</span>
              <span className="tf-meta-value tf-meta-balance">
                Ξ {parseFloat(walletBalance).toFixed(4)}
              </span>
            </div>
          )}
        </div>

        {/* Submit */}
        <motion.button
          id="send-tip-btn"
          type="submit"
          className="btn btn-emerald btn-full tf-send-btn"
          disabled={!canSubmit || !amount}
          whileHover={canSubmit && amount ? { scale: 1.02 } : {}}
          whileTap={canSubmit && amount ? { scale: 0.98 } : {}}
        >
          {isBusy ? (
            <>
              <span className="btn-spinner" style={{ borderColor: "rgba(0,0,0,0.15)", borderTopColor: "#09090B" }} />
              {txStatus === "waiting" ? "Confirm in MetaMask…" : "Processing…"}
            </>
          ) : (
            <><Send size={15} /> Send Tip</>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}
