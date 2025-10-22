// Blockchain Simulation for BondToken Demo
class BlockchainSimulator {
    constructor() {
        this.nodes = {
            issuer: {
                address: '0x742d35Cc6634C0532925a3b8D6Ac6E2f4E8f7E5A',
                name: 'Government Treasury',
                role: 'issuer',
                balance: '100.0 ETH',
                tokenBalance: 1000, // Initial token balance
                privateKey: '0x1234567890abcdef...',
                isOnline: true
            },
            investorA: {
                address: '0x8ba1f109551bD432803012645Hac136c',
                name: 'Pension Fund Alpha',
                role: 'institutional_investor',
                balance: '50.0 ETH',
                tokenBalance: 0, // Initial token balance
                privateKey: '0xabcdef1234567890...',
                isOnline: true
            },
            investorB: {
                address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
                name: 'Hedge Fund Beta',
                role: 'institutional_investor',
                balance: '30.0 ETH',
                tokenBalance: 0, // Initial token balance
                privateKey: '0x9876543210fedcba...',
                isOnline: true
            }
        };
        
        this.blockchain = {
            chainId: 31337, // Hardhat local network
            blockNumber: 12345,
            gasPrice: '20 Gwei',
            network: 'Hardhat Local Network'
        };
        
        this.contracts = {};
        this.transactions = [];
        this.currentViewer = 'issuer';
    }

    // Simulate blockchain transaction
    async simulateTransaction(from, to, functionName, params, value = '0') {
        const tx = {
            hash: '0x' + Math.random().toString(16).substr(2, 64),
            from: from,
            to: to,
            functionName: functionName,
            params: params,
            value: value,
            gasUsed: Math.floor(Math.random() * 100000) + 50000,
            gasPrice: '20 Gwei',
            blockNumber: this.blockchain.blockNumber++,
            timestamp: new Date().toISOString(),
            status: 'pending'
        };

        this.transactions.push(tx);
        
        // Simulate mining time
        await this.delay(1500);
        tx.status = 'confirmed';
        
        return tx;
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Deploy contract from issuer's perspective
    async deployContract(issuerNode) {
        const issuer = this.nodes[issuerNode];
        
        const tx = await this.simulateTransaction(
            issuer.address,
            '0x0000000000000000000000000000000000000000', // Contract creation
            'constructor',
            ['IDN-BOND-2025', 'IDNB25', '1000000000000000000000', Math.floor(Date.now()/1000) + 2592000, '1000000000000000000'],
            '0'
        );

        const contractAddress = '0x' + Math.random().toString(16).substr(2, 40);
        this.contracts[contractAddress] = {
            address: contractAddress,
            name: 'IDN-BOND-2025',
            symbol: 'IDNB25',
            totalSupply: '1000',
            faceValue: '1.0 ETH',
            maturity: Math.floor(Date.now()/1000) + 2592000,
            owner: issuer.address,
            deployedBy: issuer.address,
            deployedAt: tx.timestamp
        };

        return { tx, contractAddress };
    }

    // Transfer tokens between nodes
    async transferTokens(contractAddress, fromNode, toNode, amount) {
        const from = this.nodes[fromNode];
        const to = this.nodes[toNode];
        
        const tx = await this.simulateTransaction(
            from.address,
            contractAddress,
            'transfer',
            [to.address, amount],
            '0'
        );

        // Update token balances
        const amountTokens = parseFloat(amount) / 1e18; // Convert from wei to tokens
        from.tokenBalance -= amountTokens;
        to.tokenBalance += amountTokens;

        return tx;
    }

    // Create coupon snapshot
    async createCouponSnapshot(contractAddress, issuerNode, couponId, amountPerToken) {
        const issuer = this.nodes[issuerNode];
        
        const tx = await this.simulateTransaction(
            issuer.address,
            contractAddress,
            'createCouponSnapshot',
            [couponId, amountPerToken],
            '0'
        );

        return tx;
    }

    // Fund coupon
    async fundCoupon(contractAddress, issuerNode, couponId, amount) {
        const issuer = this.nodes[issuerNode];
        
        const tx = await this.simulateTransaction(
            issuer.address,
            contractAddress,
            'fundCoupon',
            [couponId],
            amount
        );

        return tx;
    }

    // Claim coupon
    async claimCoupon(contractAddress, investorNode, couponId) {
        const investor = this.nodes[investorNode];
        
        const tx = await this.simulateTransaction(
            investor.address,
            contractAddress,
            'claimCoupon',
            [couponId],
            '0'
        );

        return tx;
    }

    getNodeInfo(nodeName) {
        return this.nodes[nodeName];
    }

    getAllNodes() {
        return Object.values(this.nodes);
    }

    getContractInfo(address) {
        return this.contracts[address];
    }

    getRecentTransactions(limit = 10) {
        return this.transactions.slice(-limit).reverse();
    }

    setCurrentViewer(nodeName) {
        this.currentViewer = nodeName;
    }

    getCurrentViewer() {
        return this.currentViewer;
    }
}

// Export for use in other files
window.BlockchainSimulator = BlockchainSimulator;
