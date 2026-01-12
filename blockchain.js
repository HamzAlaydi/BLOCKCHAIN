const crypto = require('crypto');

class Transaction {
  constructor(fromAddress, toAddress, amount) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.timestamp = Date.now();
    this.signature = null;
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.timestamp)
      .digest('hex');
  }

  sign(privateKey) {
    if (this.fromAddress === null) {
      return;
    }
    const dataToSign = this.calculateHash() + privateKey;
    this.signature = crypto.createHash('sha256').update(dataToSign).digest('hex');
  }

  isValid() {
    if (this.fromAddress === null) {
      return true;
    }
    if (!this.signature || this.signature.length === 0) {
      return false;
    }
    return true;
  }
}

class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.previousHash = previousHash;
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.transactions) +
        this.nonce
      )
      .digest('hex');
  }

  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0');
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`Block mined: ${this.hash}`);
  }

  hasValidTransactions() {
    for (const tx of this.transactions) {
      if (!tx.isValid()) {
        return false;
      }
    }
    return true;
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.miningReward = 100;
  }

  createGenesisBlock() {
    return new Block(Date.parse('2024-01-01'), [], '0');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    this.pendingTransactions.push(rewardTx);

    const block = new Block(
      Date.now(),
      this.pendingTransactions,
      this.getLatestBlock().hash
    );

    console.log('Mining block...');
    block.mineBlock(this.difficulty);

    this.chain.push(block);
    this.pendingTransactions = [];

    console.log('Block successfully added to chain!');
  }

  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('Transaction must include from and to address');
    }
    if (!transaction.isValid()) {
      throw new Error('Cannot add invalid transaction');
    }
    if (transaction.amount <= 0) {
      throw new Error('Transaction amount must be greater than 0');
    }

    const walletBalance = this.getBalanceOfAddress(transaction.fromAddress);
    if (walletBalance < transaction.amount) {
      throw new Error('Not enough balance');
    }

    this.pendingTransactions.push(transaction);
    console.log('Transaction added to pending list');
  }

  getBalanceOfAddress(address) {
    let balance = 0;
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === address) {
          balance -= tx.amount;
        }
        if (tx.toAddress === address) {
          balance += tx.amount;
        }
      }
    }
    return balance;
  }

  isChainValid() {
    const realGenesis = JSON.stringify(this.createGenesisBlock());
    if (realGenesis !== JSON.stringify(this.chain[0])) {
      return false;
    }

    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        console.log(`Hash mismatch at block ${i}`);
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        console.log(`Previous hash mismatch at block ${i}`);
        return false;
      }

      if (!currentBlock.hasValidTransactions()) {
        console.log(`Invalid transactions in block ${i}`);
        return false;
      }
    }

    return true;
  }

  printChain() {
    console.log('\n========== BLOCKCHAIN ==========');
    this.chain.forEach((block, index) => {
      console.log(`\nBlock ${index}:`);
      console.log(`  Previous Hash: ${block.previousHash}`);
      console.log(`  Hash: ${block.hash}`);
      console.log(`  Timestamp: ${new Date(block.timestamp).toLocaleString()}`);
      console.log(`  Nonce: ${block.nonce}`);
      console.log(`  Transactions: ${block.transactions.length}`);
      block.transactions.forEach((tx, txIndex) => {
        console.log(`    Tx ${txIndex}: ${tx.fromAddress || 'Mining Reward'} -> ${tx.toAddress} (${tx.amount} coins)`);
      });
    });
    console.log('\n================================\n');
  }
}

module.exports = {
  Blockchain,
  Block,
  Transaction
};
