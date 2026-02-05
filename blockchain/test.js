const Blockchain = require("./blockchain");

const carChain = new Blockchain();

// Register car parts
carChain.createNewTransaction(
  "ENG-001-A",
  "Toyota Factory",
  "Japan"
);

carChain.createNewTransaction(
  "BRK-778-X",
  "Bosch Manufacturer",
  "Germany"
);

// Mine block
let previousBlock = carChain.getLastBlock();
let nonce = carChain.proofOfWork(
  previousBlock.hash,
  carChain.pendingTransactions
);

let hash = carChain.hashBlock(
  previousBlock.hash,
  carChain.pendingTransactions,
  nonce
);

carChain.createNewBlock(nonce, previousBlock.hash, hash);

// Transfer ownership + update location
carChain.createNewTransaction(
  "ENG-001-A",
  "Lagos Auto Dealer",
  "Lagos, Nigeria"
);

// Mine again
previousBlock = carChain.getLastBlock();
nonce = carChain.proofOfWork(
  previousBlock.hash,
  carChain.pendingTransactions
);

hash = carChain.hashBlock(
  previousBlock.hash,
  carChain.pendingTransactions,
  nonce
);

carChain.createNewBlock(nonce, previousBlock.hash, hash);

// View blockchain
console.log(JSON.stringify(carChain, null, 2));
