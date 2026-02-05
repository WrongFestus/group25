class Transaction {
  constructor({
    serialNumber,
    action,
    fromOwner = null,
    toOwner = null,
    location = null
  }) {
    this.serialNumber = serialNumber;
    this.action = action;
    this.fromOwner = fromOwner;
    this.toOwner = toOwner;
    this.location = location;
    this.timestamp = new Date().toISOString();
  }
}

module.exports = Transaction;
