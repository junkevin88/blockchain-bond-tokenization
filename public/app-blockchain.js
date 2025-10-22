// BondToken Demo Application with Blockchain Simulation
class BondTokenDemo {
    constructor() {
        this.blockchain = new BlockchainSimulator();
        this.currentContract = null;
        this.init();
    }

    async init() {
        this.log('🚀 Initializing BondToken Demo...');
        this.log('⛓️ Connected to Hardhat Local Network (Chain ID: 31337)');
        this.updateBlockchainInfo();
        this.updateParticipantsView();
        this.log('✅ Blockchain simulator initialized');
    }

    updateBlockchainInfo() {
        document.getElementById('currentBlock').textContent = this.blockchain.blockchain.blockNumber;
        document.getElementById('networkName').textContent = this.blockchain.blockchain.network;
    }

    updateParticipantsView() {
        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        document.getElementById('currentViewerName').textContent = nodeInfo.name;
        
        // Update active participant card
        document.querySelectorAll('.participant-card').forEach(card => {
            card.classList.remove('active');
        });
        const activeCard = document.querySelector(`.participant-card`);
        if (activeCard) {
            activeCard.classList.add('active');
        }
    }

    updateUI(data) {
        // Update contract information
        if (data.contractAddress) {
            document.getElementById('contractAddress').textContent = data.contractAddress;
        }
        if (data.totalSupply) {
            document.getElementById('totalSupply').textContent = data.totalSupply;
        }
        if (data.faceValue) {
            document.getElementById('faceValue').textContent = data.faceValue;
        }
        if (data.maturityDate) {
            document.getElementById('maturityDate').textContent = data.maturityDate;
        }
        if (data.owner) {
            document.getElementById('owner').textContent = data.owner;
        }

        // Update balances
        if (data.balances) {
            document.getElementById('issuerBalance').textContent = `${data.balances.issuer} tokens`;
            document.getElementById('investorABalance').textContent = `${data.balances.investorA} tokens`;
            document.getElementById('investorBBalance').textContent = `${data.balances.investorB} tokens`;
        }
    }

    updateBlockchainTransactions() {
        const transactions = this.blockchain.getRecentTransactions(5);
        const container = document.getElementById('blockchainTransactions');
        
        if (transactions.length === 0) {
            container.innerHTML = '<p>No transactions yet...</p>';
            return;
        }

        container.innerHTML = transactions.map(tx => `
            <div class="transaction-item">
                <span class="tx-hash">${tx.hash}</span>
                <span class="tx-status ${tx.status}">${tx.status}</span>
                <div class="tx-details">
                    From: ${tx.from}<br>
                    To: ${tx.to}<br>
                    Function: ${tx.functionName}(${tx.params.join(', ')})<br>
                    Gas Used: ${tx.gasUsed} | Block: ${tx.blockNumber}
                </div>
            </div>
        `).join('');
    }

    log(message, type = 'info') {
        const logElement = document.getElementById('transactionLog');
        const timestamp = new Date().toLocaleTimeString();
        const className = type === 'error' ? 'error' : type === 'warning' ? 'warning' : type === 'success' ? 'success' : 'info';
        
        const logEntry = document.createElement('p');
        logEntry.className = className;
        logEntry.innerHTML = `[${timestamp}] ${message}`;
        
        logElement.appendChild(logEntry);
        logElement.scrollTop = logElement.scrollHeight;
    }

    // Blockchain Demo Functions
    async deployBond() {
        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        
        this.log(`🏛️ ${nodeInfo.name} deploying BondToken contract...`);
        
        try {
            const { tx, contractAddress } = await this.blockchain.deployContract(currentNode);
            this.currentContract = contractAddress;
            
            const contractInfo = this.blockchain.getContractInfo(contractAddress);
            
            // Get initial balances from blockchain simulator
            const issuerBalance = this.blockchain.getNodeInfo('issuer').tokenBalance;
            const investorABalance = this.blockchain.getNodeInfo('investorA').tokenBalance;
            const investorBBalance = this.blockchain.getNodeInfo('investorB').tokenBalance;
            
            this.updateUI({
                contractAddress: contractAddress,
                totalSupply: '1000.0',
                faceValue: '1.0 ETH',
                maturityDate: new Date(contractInfo.maturity * 1000).toLocaleDateString(),
                owner: contractInfo.owner,
                balances: {
                    issuer: issuerBalance.toFixed(1),
                    investorA: investorABalance.toFixed(1),
                    investorB: investorBBalance.toFixed(1)
                }
            });
            
            this.updateBlockchainTransactions();
            this.log(`✅ BondToken deployed successfully by ${nodeInfo.name}!`, 'success');
            this.log(`📄 Contract Address: ${contractAddress}`);
            this.log(`⛓️ Transaction Hash: ${tx.hash}`);
        } catch (error) {
            this.log(`❌ Deployment failed: ${error.message}`, 'error');
        }
    }

    async distributeTokens() {
        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        
        if (!this.currentContract) {
            this.log('❌ Please deploy a contract first', 'error');
            return;
        }
        
        this.log(`💰 ${nodeInfo.name} distributing tokens to investors...`);
        
        try {
            // Transfer to Investor A
            const tx1 = await this.blockchain.transferTokens(
                this.currentContract, 
                currentNode, 
                'investorA', 
                '300000000000000000000'
            );
            
            // Transfer to Investor B
            const tx2 = await this.blockchain.transferTokens(
                this.currentContract, 
                currentNode, 
                'investorB', 
                '200000000000000000000'
            );
            
            // Get updated balances from blockchain simulator
            const issuerBalance = this.blockchain.getNodeInfo('issuer').tokenBalance;
            const investorABalance = this.blockchain.getNodeInfo('investorA').tokenBalance;
            const investorBBalance = this.blockchain.getNodeInfo('investorB').tokenBalance;
            
            this.updateUI({
                balances: {
                    issuer: issuerBalance.toFixed(1),
                    investorA: investorABalance.toFixed(1),
                    investorB: investorBBalance.toFixed(1)
                }
            });
            
            this.updateBlockchainTransactions();
            this.log('✅ Tokens distributed successfully!', 'success');
            this.log(`📊 Issuer: 500 tokens, Investor A: 300 tokens, Investor B: 200 tokens`);
            this.log(`⛓️ Transfer A: ${tx1.hash}`);
            this.log(`⛓️ Transfer B: ${tx2.hash}`);
        } catch (error) {
            this.log(`❌ Token distribution failed: ${error.message}`, 'error');
        }
    }

    async createCoupon() {
        const amount = document.getElementById('couponAmount').value;
        if (!amount || parseFloat(amount) <= 0) {
            this.log('❌ Please enter a valid coupon amount', 'error');
            return;
        }

        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        
        if (!this.currentContract) {
            this.log('❌ Please deploy a contract first', 'error');
            return;
        }
        
        if (currentNode !== 'issuer') {
            this.log('❌ Only the issuer can create coupon snapshots', 'error');
            return;
        }
        
        this.log(`🎫 ${nodeInfo.name} creating coupon snapshot with ${amount} ETH per token...`);
        
        try {
            const amountWei = (parseFloat(amount) * 1e18).toString();
            const tx = await this.blockchain.createCouponSnapshot(
                this.currentContract, 
                currentNode, 
                1, 
                amountWei
            );
            
            const totalNeeded = (1000 * parseFloat(amount)).toFixed(4);
            
            // Show coupon info
            document.getElementById('couponInfo').style.display = 'block';
            document.getElementById('couponId').textContent = '1';
            document.getElementById('couponAmountPerToken').textContent = `${amount} ETH`;
            document.getElementById('couponTotalNeeded').textContent = `${totalNeeded} ETH`;
            document.getElementById('couponFunded').textContent = 'No';
            
            this.updateBlockchainTransactions();
            this.log('✅ Coupon snapshot created successfully!', 'success');
            this.log(`💰 Total funding needed: ${totalNeeded} ETH`);
            this.log(`⛓️ Transaction Hash: ${tx.hash}`);
        } catch (error) {
            this.log(`❌ Coupon creation failed: ${error.message}`, 'error');
        }
    }

    async fundCoupon() {
        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        
        if (!this.currentContract) {
            this.log('❌ Please deploy a contract first', 'error');
            return;
        }
        
        if (currentNode !== 'issuer') {
            this.log('❌ Only the issuer can fund coupons', 'error');
            return;
        }
        
        this.log(`💸 ${nodeInfo.name} funding coupon...`);
        
        try {
            const totalNeeded = document.getElementById('couponTotalNeeded').textContent;
            const amountWei = (parseFloat(totalNeeded.split(' ')[0]) * 1e18).toString();
            
            const tx = await this.blockchain.fundCoupon(
                this.currentContract, 
                currentNode, 
                1, 
                amountWei
            );
            
            document.getElementById('couponFunded').textContent = 'Yes';
            
            this.updateBlockchainTransactions();
            this.log('✅ Coupon funded successfully!', 'success');
            this.log('🎯 Coupon is now ready for claims');
            this.log(`⛓️ Transaction Hash: ${tx.hash}`);
        } catch (error) {
            this.log(`❌ Coupon funding failed: ${error.message}`, 'error');
        }
    }

    async claimCoupon(investor) {
        const currentNode = this.blockchain.getCurrentViewer();
        const nodeInfo = this.blockchain.getNodeInfo(currentNode);
        
        if (!this.currentContract) {
            this.log('❌ Please deploy a contract first', 'error');
            return;
        }
        
        if (currentNode !== `investor${investor}`) {
            this.log(`❌ Only Investor ${investor} can claim their coupon`, 'error');
            return;
        }
        
        if (document.getElementById('couponFunded').textContent !== 'Yes') {
            this.log('❌ Coupon must be funded before claiming', 'error');
            return;
        }
        
        this.log(`💸 ${nodeInfo.name} claiming coupon...`);
        
        try {
            const tx = await this.blockchain.claimCoupon(
                this.currentContract, 
                currentNode, 
                1
            );
            
            const amount = document.getElementById('couponAmount').value;
            const balance = investor === 'A' ? '300' : '200';
            const claimAmount = (parseFloat(balance) * parseFloat(amount)).toFixed(4);
            
            const resultsDiv = document.getElementById('claimResults');
            const result = document.createElement('div');
            result.innerHTML = `
                <p><strong>${nodeInfo.name} Claim Result:</strong></p>
                <p>Balance: ${balance} tokens</p>
                <p>Coupon Rate: ${amount} ETH per token</p>
                <p>Claimed Amount: ${claimAmount} ETH</p>
                <p style="color: #28a745; font-weight: bold;">✅ Claim successful!</p>
            `;
            resultsDiv.appendChild(result);
            
            this.updateBlockchainTransactions();
            this.log(`✅ ${nodeInfo.name} claimed ${claimAmount} ETH successfully!`, 'success');
            this.log(`⛓️ Transaction Hash: ${tx.hash}`);
        } catch (error) {
            this.log(`❌ Claim failed for ${nodeInfo.name}: ${error.message}`, 'error');
        }
    }

    async refreshData() {
        this.log('🔄 Refreshing blockchain data...');
        await this.delay(1000);
        this.updateBlockchainInfo();
        this.updateBlockchainTransactions();
        this.log('✅ Data refreshed successfully!', 'success');
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the demo when the page loads
let demo;

document.addEventListener('DOMContentLoaded', () => {
    demo = new BondTokenDemo();
});

// Global functions for button clicks
function deployBond() {
    demo.deployBond();
}

function distributeTokens() {
    demo.distributeTokens();
}

function createCoupon() {
    demo.createCoupon();
}

function fundCoupon() {
    demo.fundCoupon();
}

function claimCoupon(investor) {
    demo.claimCoupon(investor);
}

function refreshData() {
    demo.refreshData();
}

function switchView(nodeName) {
    demo.blockchain.setCurrentViewer(nodeName);
    demo.updateParticipantsView();
    const nodeInfo = demo.blockchain.getNodeInfo(nodeName);
    demo.log(`👤 Switched to ${nodeInfo.name} perspective`);
}
