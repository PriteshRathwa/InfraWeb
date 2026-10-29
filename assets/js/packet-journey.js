const packetStages = [
  {
    name: "DNS",
    label: "01",
    title: "DNS resolution",
    explanation: "The client asks a resolver for the IP address behind app.example.net. DNS turns a human-friendly name into a destination.",
    device: "DNS resolver",
    headers: [["Query", "A app.example.net"], ["Answer", "20.42.18.7"], ["TTL", "300 seconds"]],
  },
  {
    name: "ARP",
    label: "02",
    title: "ARP lookup",
    explanation: "The destination is outside the local subnet, so the client needs the MAC address of its default gateway before it can send the Ethernet frame.",
    device: "Default gateway",
    headers: [["Source IP", "10.0.0.24"], ["Gateway IP", "10.0.0.1"], ["Gateway MAC", "aa:bb:cc:01:02:03"]],
  },
  {
    name: "ROUTE",
    label: "03",
    title: "Routing decision",
    explanation: "The router removes the local frame, checks its routing table, decrements the IP TTL, and forwards the packet toward the server network.",
    device: "Edge router",
    headers: [["Destination", "20.42.18.7"], ["Next hop", "203.0.113.1"], ["IP TTL", "63"]],
  },
  {
    name: "TCP",
    label: "04",
    title: "TCP three-way handshake",
    explanation: "Before application data moves, TCP establishes a reliable session: SYN, SYN-ACK, then ACK. Port 443 is now ready.",
    device: "Transport layer",
    headers: [["Flags", "SYN → SYN-ACK → ACK"], ["Client port", "51524"], ["Server port", "443"]],
  },
  {
    name: "TLS",
    label: "05",
    title: "TLS negotiation",
    explanation: "The client and server agree on encryption parameters and authenticate the server certificate before protecting the request.",
    device: "HTTPS endpoint",
    headers: [["Version", "TLS 1.3"], ["Cipher", "AES-256-GCM"], ["Certificate", "app.example.net"]],
  },
  {
    name: "HTTP",
    label: "06",
    title: "HTTP request",
    explanation: "The encrypted application request reaches Nginx. The server routes it to the correct site and returns the response.",
    device: "Nginx web server",
    headers: [["Method", "GET /"], ["Host", "app.example.net"], ["Status", "200 OK"]],
  },
];

const packetHost = document.querySelector("#packet-host");
const packetSend = document.querySelector("#packet-send");
const packetRoute = document.querySelector("#packet-route");
const packetDetail = document.querySelector("#packet-detail");
const packetBeam = document.querySelector("#packet-beam");
let activeStage = -1;
let journeyTimer;
const stageDwellTime = 2400;

function renderStages() {
  packetRoute.innerHTML = packetStages.map((stage, index) => `
    <button class="packet-stage" type="button" data-stage="${index}" aria-pressed="false">
      <small>${stage.label}</small>${stage.name}
    </button>
  `).join("");
  packetRoute.querySelectorAll(".packet-stage").forEach((button) => {
    button.addEventListener("click", () => selectStage(Number(button.dataset.stage)));
  });
}

function renderDetail(stage) {
  packetDetail.innerHTML = `
    <div class="packet-detail-grid">
      <div>
        <span class="packet-detail-kicker">${stage.device} // ${stage.name}</span>
        <h4>${stage.title}</h4>
        <p>${stage.explanation}</p>
      </div>
      <div class="packet-headers">
        ${stage.headers.map(([key, value]) => `<div><span>${key}: </span><strong>${value}</strong></div>`).join("")}
      </div>
    </div>
  `;
}

function selectStage(index) {
  activeStage = index;
  packetRoute.querySelectorAll(".packet-stage").forEach((button, buttonIndex) => {
    button.classList.toggle("is-active", buttonIndex === index);
    button.classList.toggle("is-complete", buttonIndex < index);
    button.setAttribute("aria-pressed", buttonIndex === index);
  });
  renderDetail(packetStages[index]);
}

function sendPacket() {
  window.clearInterval(journeyTimer);
  packetSend.disabled = true;
  packetSend.textContent = "Tracing...";
  packetBeam.classList.remove("is-moving");
  void packetBeam.offsetWidth;
  packetBeam.classList.add("is-moving");
  selectStage(0);
  let stage = 1;
  journeyTimer = window.setInterval(() => {
    selectStage(stage);
    stage += 1;
    if (stage === packetStages.length) {
      window.clearInterval(journeyTimer);
      packetSend.disabled = false;
      packetSend.textContent = "Send packet again";
    }
  }, stageDwellTime);
}

packetSend.addEventListener("click", sendPacket);
packetHost.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendPacket();
});

renderStages();
