# 💚 The Thank-You Wall

<p align="center">
  <img src="./assets/banner.png" alt="The Thank-You Wall Banner" width="100%">
</p>

<p align="center">

![Solidity](https://img.shields.io/badge/Solidity-0.8.x-363636?logo=solidity)
![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-3C3C3D?logo=ethereum)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![ethers.js](https://img.shields.io/badge/ethers.js-v6-243D54)
![MetaMask](https://img.shields.io/badge/Wallet-MetaMask-F6851B?logo=metamask)
![License](https://img.shields.io/badge/License-MIT-green)

</p>

---

# 🌟 Overview

**The Thank-You Wall** is a decentralized tipping platform that enables supporters to send Ethereum (ETH) and personalized messages directly to creators without intermediaries.

Built on **Ethereum Sepolia**, the application ensures every contribution is permanently recorded on-chain. The frontend listens to blockchain events in real time, allowing new tips to instantly appear on the live supporter feed.

---

# ✨ Features

- 🔗 MetaMask Wallet Integration
- 💰 Send ETH Tips
- 💬 Personalized Messages
- ⚡ Live Supporter Feed
- ⛓️ Ethereum Smart Contract
- 🔍 Etherscan Verification
- 📱 Responsive UI
- 🚀 Real-Time Event Listening
- 🔒 Transparent & Trustless

---

# 🏗️ System Architecture

<p align="center">
<img src="./assets/architecture.png" width="100%">
</p>

The application consists of five major layers:

- **Frontend** (React + TypeScript)
- **MetaMask Wallet**
- **Ethereum Sepolia Blockchain**
- **TipJar Smart Contract**
- **Real-Time Event Listener (ethers.js)**

The frontend communicates with MetaMask for authentication and transaction signing. Once the smart contract executes, it emits a **NewTip** event which is captured using **ethers.js**, automatically updating the supporter feed without requiring a backend.

---

# 🔄 System Flow

<p align="center">
<img src="./assets/system-flow.png" width="100%">
</p>

### Workflow

1. User connects MetaMask.
2. User enters ETH amount and message.
3. Frontend invokes `tip(message)`.
4. MetaMask prompts transaction confirmation.
5. Transaction is broadcast to Ethereum Sepolia.
6. Smart contract executes.
7. `NewTip` event is emitted.
8. ethers.js listens to the event.
9. Live supporter feed updates.
10. Transaction remains permanently stored on-chain.

---

# ⚙️ Technology Stack

| Layer | Technology |
|--------|------------|
| Frontend | React, TypeScript, Vite |
| Blockchain | Solidity |
| Wallet | MetaMask |
| Library | ethers.js v6 |
| IDE | Remix IDE |
| Network | Ethereum Sepolia |
| Deployment | Vercel |
| Explorer | Etherscan |

---

# 📂 Project Structure

```text
thank-you-wall
│
├── assets
│   ├── banner.png
│   ├── architecture.png
│   └── system-flow.png
│
├── contracts
│   └── TipJar.sol
│
├── src
│   ├── components
│   ├── hooks
│   ├── config.ts
│   ├── App.tsx
│   └── main.tsx
│
├── public
├── package.json
└── README.md
```

---

# 📜 Smart Contract

### Network

Ethereum Sepolia Testnet

### Contract Address

```text
0xC44fF0BA6fd0BF27704f1d2d4c7c2a54Ae83E3f0
```

---

### Core Functions

```solidity
tip(string message) payable
```

Allows supporters to send ETH with a personalized message.

---

```solidity
withdraw()
```

Allows only the creator (contract owner) to withdraw accumulated tips.

---

### Event

```solidity
event NewTip(
    address indexed from,
    uint256 amount,
    string message,
    uint256 timestamp
);
```

The frontend subscribes to this event to provide real-time updates.

---

# 🚀 Getting Started

Clone the repository

```bash
git clone https://github.com/Sanaya77/web3-thank-you-wall.git
```

Move into the project

```bash
cd thank-you-wall
```

Install dependencies

```bash
npm install
```

Run locally

```bash
npm run dev
```

---

# 🌐 Deployment

### Live Demo

```
https://your-vercel-app.vercel.app
```

### Etherscan

```
https://sepolia.etherscan.io/address/0xC44fF0BA6fd0BF27704f1d2d4c7c2a54Ae83E3f0
```

---

# 🎯 Challenge Requirements Completed

- ✅ MetaMask Wallet Integration
- ✅ Smart Contract Deployment
- ✅ Ethereum Sepolia Integration
- ✅ ETH Tipping Functionality
- ✅ Personalized Messages
- ✅ Live Event-Based Supporter Feed
- ✅ On-chain Transaction Storage
- ✅ Responsive Frontend
- ✅ Etherscan Verification

---

# 🔮 Future Improvements

- ENS Name Resolution
- Creator Profiles
- NFT Supporter Badges
- Multi-token Support
- Analytics Dashboard
- QR Code Payments
- IPFS Media Attachments
- Theme Customization
- Tip Leaderboards

---

# 👩‍💻 Author

## **Sanaya Y. Kulkarni**

Information Technology Student • Web3 Developer

**GitHub**

https://github.com/Sanaya77


# 📄 License

Licensed under the MIT License.

---

# ❤️ Built For

**MetaMask Community Builder Challenge – Pune**

Built using **Solidity**, **React**, **TypeScript**, **ethers.js**, **MetaMask**, and **Ethereum Sepolia**.