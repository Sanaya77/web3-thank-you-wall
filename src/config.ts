// ============================================================
// The Thank-You Wall — Contract Configuration
// Paste your deployed Sepolia contract details below.
// ============================================================

export const CONTRACT_ADDRESS: string = "0xC44fF0BA6fd0BF27704f1d2d4c7c2a54Ae83E3f0";
// Example: "0x19d........"

export const CONTRACT_ABI: object[] = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "length",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "maxLength",
        "type": "uint256"
      }
    ],
    "name": "MessageTooLong",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotOwner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NothingToWithdraw",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "message",
        "type": "string"
      }
    ],
    "name": "tip",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TransferFailed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "ZeroTip",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "message",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "NewTip",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Withdrawal",
    "type": "event"
  },
  {
    "stateMutability": "payable",
    "type": "fallback"
  },
  {
    "stateMutability": "payable",
    "type": "receive"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Sepolia chain ID (do not change)
export const SEPOLIA_CHAIN_ID = 11155111;

// Sepolia Etherscan base URL for tx links
export const ETHERSCAN_BASE = "https://sepolia.etherscan.io/tx/";

// ── Creator Profile Configuration ──────────────────────────────
// Customise these to match the creator's identity.
export const CREATOR_CONFIG = {
  name: "Creator Name",
  bio: "Supporting creativity through decentralised technology. Every tip goes directly on-chain.",
  avatarUrl: "",          // Leave empty to auto-generate from contract address
  github:  "",            // e.g. "https://github.com/yourname"
  twitter: "",            // e.g. "https://twitter.com/yourname"
  website: "",            // e.g. "https://yourwebsite.com"
};