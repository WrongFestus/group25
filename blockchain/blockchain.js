const Block = require("./block");
const Transaction = require("./transaction");

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.pendingTransactions = [];
    this.partOwners = {};// serialNumber → owner
    this.pendingRequests = []; 
  }

  createGenesisBlock() {
    return new Block(0, Date.now(), [], "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  registerPart(serialNumber, owner, location) {
    if (this.partOwners[serialNumber]) {
      throw new Error("Part already registered");
    }

    this.partOwners[serialNumber] = owner;

    this.pendingTransactions.push(
      new Transaction({
        serialNumber,
        action: "REGISTER",
        toOwner: owner,
        location
      })
    );
  }

  requestPart(serialNumber, buyer) {
    // store pending request
    this.pendingRequests.push({
      serialNumber,
      buyer,
      timestamp: Date.now()
    });

    this.pendingTransactions.push(
      new Transaction({
        serialNumber,
        action: "REQUEST",
        toOwner: buyer,
        timestamp: Date.now()
      })
    );
  }

  getPendingRequests() {
    return this.pendingRequests;
  }

  approveRequest(serialNumber, buyer, deliveryLocation) {
    const currentOwner = this.partOwners[serialNumber];
    if (!currentOwner) throw new Error("Part not registered");

    // ensure this request exists
    const idx = this.pendingRequests.findIndex(
      r => r.serialNumber === serialNumber && r.buyer === buyer
    );
    if (idx === -1) throw new Error("Request not found");

    // perform transfer
    this.transferOwnership(serialNumber, currentOwner, buyer, deliveryLocation);

    // remove request after approval
    this.pendingRequests.splice(idx, 1);
  }

  transferOwnership(serialNumber, currentOwner, newOwner, deliveryLocation) {
    if (this.partOwners[serialNumber] !== currentOwner) {
      throw new Error("Only current owner can transfer this part");
    }

    this.partOwners[serialNumber] = newOwner;

    this.pendingTransactions.push(
      new Transaction({
        serialNumber,
        action: "TRANSFER",
        fromOwner: currentOwner,
        toOwner: newOwner,
        location: deliveryLocation
      })
    );
  }

  mineBlock() {
    const block = new Block(
      this.chain.length,
      Date.now(),
      this.pendingTransactions,
      this.getLatestBlock().hash
    );

    this.chain.push(block);
    this.pendingTransactions = [];
    return block;
  }
}

module.exports = Blockchain;
