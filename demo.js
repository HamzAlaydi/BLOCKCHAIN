const { Blockchain, Transaction } = require('./blockchain');

console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║          SIMPLE BLOCKCHAIN DEMONSTRATION                  ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

console.log('1. Creating a new blockchain...');
const myBlockchain = new Blockchain();

const wallet1 = 'wallet1-address';
const wallet2 = 'wallet2-address';
const wallet3 = 'wallet3-address';

console.log('\n2. Mining the first block (Genesis block mining reward)...');
myBlockchain.minePendingTransactions(wallet1);
console.log(`   Balance of wallet1: ${myBlockchain.getBalanceOfAddress(wallet1)} coins\n`);

console.log('3. Creating and adding transactions...');
const tx1 = new Transaction(wallet1, wallet2, 50);
tx1.sign('private-key-1');
myBlockchain.addTransaction(tx1);

const tx2 = new Transaction(wallet1, wallet3, 25);
tx2.sign('private-key-1');
myBlockchain.addTransaction(tx2);

console.log('   Transaction 1: wallet1 -> wallet2 (50 coins)');
console.log('   Transaction 2: wallet1 -> wallet3 (25 coins)');

console.log('\n4. Mining block with pending transactions...');
myBlockchain.minePendingTransactions(wallet1);

console.log('\n5. Creating more transactions...');
const tx3 = new Transaction(wallet2, wallet3, 20);
tx3.sign('private-key-2');
myBlockchain.addTransaction(tx3);

console.log('   Transaction 3: wallet2 -> wallet3 (20 coins)');

console.log('\n6. Mining another block...');
myBlockchain.minePendingTransactions(wallet2);

console.log('\n7. Checking wallet balances:');
console.log(`   wallet1 balance: ${myBlockchain.getBalanceOfAddress(wallet1)} coins`);
console.log(`   wallet2 balance: ${myBlockchain.getBalanceOfAddress(wallet2)} coins`);
console.log(`   wallet3 balance: ${myBlockchain.getBalanceOfAddress(wallet3)} coins`);

console.log('\n8. Validating blockchain...');
const isValid = myBlockchain.isChainValid();
console.log(`   Blockchain is valid: ${isValid ? 'YES' : 'NO'}`);

myBlockchain.printChain();

console.log('9. Testing tampering detection...');
console.log('   Attempting to tamper with a transaction (changing amount)...');

try {
  myBlockchain.chain[1].transactions[0].amount = 1000;
  console.log('   Transaction amount changed from 50 to 1000');
} catch (error) {
  console.log('   Error:', error.message);
}

console.log('\n10. Validating blockchain after tampering...');
const isValidAfterTampering = myBlockchain.isChainValid();
console.log(`    Blockchain is valid: ${isValidAfterTampering ? 'YES' : 'NO'}`);

if (!isValidAfterTampering) {
  console.log('   Tampering detected! The blockchain validation failed.');
  console.log('   This demonstrates that the blockchain can detect unauthorized changes.');
}

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║                    DEMO COMPLETE                           ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');
