const express = require("express");
const cors = require("cors");
const Blockchain = require("./blockchain");
const Transaction = require("./transaction");

const app = express();
const carChain = new Blockchain();

app.use(cors());
app.use(express.json());

app.post("/track", (req, res) => {
  const { serialNumber, location } = req.body; 

  if (!serialNumber || !location) {
    return res.status(400).json({ error: "Missing data" });
  }

  const tx = new Transaction(serialNumber, "TRACK", { location });
  carChain.addTransaction(tx);
  const block = carChain.mineBlock();

  res.json({
    message: "Car part location recorded",
    block
  });
});

app.post("/transfer", (req, res) => {
  try {
    const { serialNumber, currentOwner, newOwner, location } = req.body;

    const owner = carChain.partOwners[serialNumber];

    if (!owner) {
      return res.status(404).json({ error: "Part not found" });
    }

    if (owner !== currentOwner) {
      return res.status(403).json({ error: "Not current owner" });
    }

    carChain.transferOwnership(
      serialNumber,
      currentOwner,
      newOwner,
      location
    );

    const block = carChain.mineBlock();

    res.json({
      message: "Ownership transferred successfully",
      block
    });

  } catch (err) {
    console.error("TRANSFER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/register", (req, res) => {
  const { serialNumber, owner, location } = req.body;
  try {
    carChain.registerPart(serialNumber, owner, location);
    carChain.mineBlock();
    res.json({ message: "Car part registered" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/request", (req, res) => {
  const { serialNumber, buyer } = req.body;
  carChain.requestPart(serialNumber, buyer);
  carChain.mineBlock();
  res.json({ message: "Purchase request sent" });
});

app.get("/requests", (req, res) => {
  res.json(carChain.getPendingRequests());
});

app.post("/approve", (req, res) => {
  try {
    const { serialNumber, buyer, deliveryLocation } = req.body;

    if (!serialNumber || !buyer || !deliveryLocation) {
      return res.status(400).json({ error: "Missing data" });
    }

    carChain.approveRequest(serialNumber, buyer, deliveryLocation);
    const block = carChain.mineBlock();

    res.json({
      message: "Request approved & ownership transferred",
      block
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/chain", (req, res) => {
  res.json(carChain.chain);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚗 Car Part Blockchain running on port ${PORT}`);
});