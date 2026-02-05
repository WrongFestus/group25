const API_URL = "http://localhost:3000";
/**
 * Track car part location
 */
async function trackPart() {
  const serialNumber = document.getElementById("trackSerial").value;
  const location = document.getElementById("trackLocation").value;

  if (!serialNumber || !location) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch(`${API_URL}/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serialNumber, location })
  });

  const data = await res.json();
  alert(data.message);
  loadChain();
}

/**
 * Transfer ownership
 */
async function transferOwnership() {
  const serialNumber = document.getElementById("transferSerial").value;
  const newOwner = document.getElementById("newOwner").value;

  if (!serialNumber || !newOwner) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch(`${API_URL}/transfer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serialNumber, newOwner })
  });

  const data = await res.json();
  alert(data.message);
  loadChain();
}

async function registerPart() {
  const serialNumber = document.getElementById("regSerial").value;
  const location = document.getElementById("regLocation").value;
  const owner = document.getElementById("regOwner").value;

  if (!serialNumber || !location || !owner) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serialNumber, owner, location })
  });

  const data = await res.json();
  alert(data.message || data.error || "Done");
  loadChain();
}

async function approveTransfer() {
  const serialNumber = document.getElementById("approveSerial")?.value;
  const newOwner = document.getElementById("approveBuyer")?.value;
  const deliveryLocation = document.getElementById("deliveryLocation")?.value;

  // current owner is the seller (same as regOwner field, or set it explicitly)
  const currentOwner = document.getElementById("regOwner")?.value;

  if (!serialNumber || !newOwner || !deliveryLocation || !currentOwner) {
    alert("Fill all fields (including current owner)");
    return;
  }

  const res = await fetch(`${API_URL}/transfer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      serialNumber,
      currentOwner,
      newOwner,
      location: deliveryLocation
    })
  });

  const data = await res.json();
  alert(data.message || data.error || "Transfer done");
}

// ✅ Load pending requests and render with accept buttons
async function loadRequests() {
  const wrap = document.getElementById("requests");
  if (!wrap) return;

  const res = await fetch(`${API_URL}/requests`);
  const requests = await res.json();

  if (!requests.length) {
    wrap.innerHTML = "<p>No pending requests.</p>";
    return;
  }
  wrap.innerHTML = requests.map((r, i) => `
    <div class="request-item">
      <span class="badge">⏳ Pending</span>

      <div class="meta">
        <div><b>Serial:</b> ${r.serialNumber}</div>
        <div><b>Buyer:</b> ${r.buyer}</div>
        <div><b>Time:</b> ${new Date(r.timestamp).toLocaleString()}</div>
      </div>

      <div class="actions">
        <input id="delivery-${i}" placeholder="Delivery Location">
        <button class="btn btn-success"
          onclick="acceptRequest('${r.serialNumber}','${r.buyer}','delivery-${i}')">
          ✅ Accept
        </button>
      </div>
    </div>
  `).join("");

}

// ✅ Accept button triggers transfer immediately
async function acceptRequest(serialNumber, buyer, deliveryInputId) {
  const deliveryLocation = document.getElementById(deliveryInputId).value;

  if (!deliveryLocation) {
    alert("Enter delivery location");
    return;
  }

  const res = await fetch(`${API_URL}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serialNumber, buyer, deliveryLocation })
  });

  const data = await res.json();
  alert(data.message || data.error || "Done");

  loadRequests();
  loadChain();
}

/**
 * Load blockchain data
 */
async function loadChain() {
  const res = await fetch(`${API_URL}/chain`);
  const chain = await res.json();

  const output = document.getElementById("output");
  if (output) output.textContent = JSON.stringify(chain, null, 2);
}


loadRequests();
loadChain();

setInterval(loadRequests, 30000);

// Load blockchain on page load
if (document.getElementById("output")) {
  loadChain();
}