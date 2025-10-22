# 🏦 BondToken Blockchain Demo

## 📖 Overview
A comprehensive blockchain-based digital bond system demonstration featuring multi-node simulation, role-based access control, and real-time transaction visualization.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Demo Server
```bash
npm start
```

### 3. Open Demo Interface
Navigate to: `http://localhost:3001`

## 🔗 Blockchain Features

### Multi-Node Network
- **Government Treasury** (Issuer): Deploy bonds, create coupons, fund payments
- **Pension Fund A** (Investor A): Purchase tokens, claim coupons
- **Hedge Fund B** (Investor B): Purchase tokens, claim coupons

### Real Blockchain Simulation
- Transaction hashes with realistic 64-character hex format
- Gas usage simulation with accurate consumption estimates
- Block-by-block transaction processing
- Network information (Chain ID: 31337, Gas Price: 20 Gwei)

### Smart Contract Integration
- BondToken contract deployment and interaction
- Coupon creation and funding mechanisms
- Token distribution and balance management
- Real-time state updates and event logging

## 🎮 Demo Workflow

### 1. Switch Perspectives
Click on participant cards to view the system from different actors' perspectives.

### 2. Deploy Bond Contract (Issuer Only)
- Switch to Government Treasury view
- Click "Deploy New Bond"
- Watch blockchain transaction simulation

### 3. Distribute Tokens (Issuer Only)
- Click "Distribute Tokens"
- View multiple blockchain transfers
- See real-time balance updates

### 4. Create & Fund Coupon (Issuer Only)
- Create coupon snapshot with custom amount
- Fund coupon with ETH
- Watch blockchain transactions

### 5. Claim Coupons (Investors Only)
- Switch to investor views
- Claim coupons based on token holdings
- View individual transaction results

## 🎯 Educational Value

### For Students
- Learn blockchain transaction mechanics
- Understand smart contract interactions
- Explore multi-node network concepts
- Study role-based permission systems

### For Stakeholders
- See transparency in action
- Understand immutable record keeping
- Experience decentralized operations
- Witness automated processes

## 🔧 Technical Stack

### Frontend
- HTML5, CSS3, JavaScript
- Ethers.js for blockchain interaction
- Responsive design with modern UI

### Backend
- Express.js server
- Blockchain simulation engine
- Real-time transaction processing

### Smart Contracts
- Solidity-based BondToken contract
- OpenZeppelin libraries for security
- ERC20 standard with snapshot functionality

## 📁 Project Structure

```
bond-mvp/
├── public/
│   ├── index.html              # Demo interface
│   ├── styles.css              # Styling and responsive design
│   ├── app-blockchain.js       # Frontend blockchain logic
│   └── blockchain-demo.js      # Blockchain simulation engine
├── contracts/
│   └── BondToken.sol           # Smart contract
├── scripts/
│   ├── deploy.ts               # Deployment script
│   └── coupon-demo.ts          # Backend demo script
├── server.js                   # Express server
└── README.md                   # This file
```

## 🎉 Perfect for Demonstrations

This demo showcases:
- ✅ Real blockchain behavior with multiple nodes
- ✅ Distributed system architecture
- ✅ Smart contract integration
- ✅ Role-based access control
- ✅ Transaction transparency
- ✅ Automated processes

**Ideal for educational presentations, stakeholder demos, and technical showcases!**

## 📞 Support
For questions or issues, check the transaction log for detailed error messages and system status updates.

---
**Built with ❤️ for the future of digital finance**
