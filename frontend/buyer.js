const API_URL = "http://localhost:3000";

// 🔍 Search for a part in the blockchain
async function searchPart() {
  const serial = document.getElementById("searchSerial")?.value;
  const output = document.getElementById("partResult");

  if (!serial) {
    alert("Enter serial number");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/chain`);
    const chain = await res.json();

    let found = null;

    for (const block of chain) {
      for (const tx of block.transactions || []) {
        if (tx.serialNumber === serial) {
          found = tx; // keep latest occurrence
        }
      }
    }

    output.textContent = found
      ? JSON.stringify(found, null, 2)
      : "❌ Part not found";

  } catch (err) {
    console.error(err);
    output.textContent = "⚠️ Error fetching blockchain";
  }
}

// 📦 Request ownership transfer
async function requestPart() {
  const serialNumber = document.getElementById("requestSerial")?.value;
  const buyer = document.getElementById("buyerName")?.value;

  if (!serialNumber || !buyer) {
    alert("Fill all fields");
    return;
  }

  const res = await fetch(`${API_URL}/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serialNumber, buyer })
  });

  const data = await res.json();
  alert(data.message || data.error || "Request sent");
}
// 🔄 Transfer ownership