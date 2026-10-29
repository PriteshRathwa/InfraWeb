const subnetInput = document.querySelector("#subnet-input");
const subnetCalculate = document.querySelector("#subnet-calculate");
const subnetNetwork = document.querySelector("#subnet-network");
const subnetBroadcast = document.querySelector("#subnet-broadcast");
const subnetHosts = document.querySelector("#subnet-hosts");
const subnetTotal = document.querySelector("#subnet-total");
const subnetResultCidr = document.querySelector("#subnet-result-cidr");
const subnetMaskLabel = document.querySelector("#subnet-mask-label");
const subnetBinaryRow = document.querySelector("#subnet-binary-row");
const subnetExplanation = document.querySelector("#subnet-explanation");
const subnetStart = document.querySelector("#subnet-start");
const subnetSubmit = document.querySelector("#subnet-submit");
const subnetTimer = document.querySelector("#subnet-timer");
const subnetPrompt = document.querySelector("#subnet-challenge-prompt");
const subnetFeedback = document.querySelector("#subnet-feedback");
const subnetAnswerNetwork = document.querySelector("#subnet-answer-network");
const subnetAnswerBroadcast = document.querySelector("#subnet-answer-broadcast");
const subnetScore = document.querySelector("#subnet-score");
const subnetBest = document.querySelector("#subnet-best");

let challenge = null;
let timerInterval = null;
let score = 0;
let bestTime = null;

function ipToNumber(ip) {
  const octets = ip.split(".");
  if (octets.length !== 4 || octets.some((octet) => !/^\d{1,3}$/.test(octet) || Number(octet) > 255)) {
    throw new Error("Enter a valid IPv4 address.");
  }
  return octets.reduce((value, octet) => (value * 256) + Number(octet), 0) >>> 0;
}

function numberToIp(number) {
  return [24, 16, 8, 0].map((shift) => (number >>> shift) & 255).join(".");
}

function parseCidr(value) {
  const match = value.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!match) throw new Error("Use CIDR notation, for example 192.168.10.0/24.");

  const address = ipToNumber(match[1]);
  const prefix = Number(match[2]);
  if (prefix < 0 || prefix > 32) throw new Error("The prefix must be between /0 and /32.");

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = address & mask;
  const total = 2 ** (32 - prefix);
  const broadcast = (network + total - 1) >>> 0;
  const hosts = prefix === 31 ? 2 : prefix === 32 ? 1 : Math.max(total - 2, 0);

  return { address, prefix, mask, network, broadcast, total, hosts };
}

function formatTime(milliseconds) {
  return `00:${(milliseconds / 1000).toFixed(1).padStart(4, "0")}`;
}

function updateTimer() {
  if (!challenge) return;
  subnetTimer.textContent = formatTime(performance.now() - challenge.startedAt);
}

function renderBinary(subnet) {
  const binary = subnet.address.toString(2).padStart(32, "0");
  subnetBinaryRow.replaceChildren();

  for (let octet = 0; octet < 4; octet += 1) {
    const octetElement = document.createElement("span");
    octetElement.className = "subnet-octet";
    binary.slice(octet * 8, octet * 8 + 8).split("").forEach((bit, index) => {
      const position = (octet * 8) + index;
      const bitElement = document.createElement("span");
      bitElement.className = `subnet-bit ${position < subnet.prefix ? "network" : "host"}`;
      bitElement.textContent = bit;
      octetElement.append(bitElement);
    });
    subnetBinaryRow.append(octetElement);
    if (octet < 3) {
      const separator = document.createElement("span");
      separator.className = "subnet-bit-separator";
      subnetBinaryRow.append(separator);
    }
  }
}

function renderSubnet(subnet) {
  const cidr = `${numberToIp(subnet.network)}/${subnet.prefix}`;
  const mask = numberToIp(subnet.mask);
  subnetResultCidr.textContent = cidr;
  subnetNetwork.textContent = numberToIp(subnet.network);
  subnetBroadcast.textContent = numberToIp(subnet.broadcast);
  subnetHosts.textContent = subnet.hosts.toLocaleString();
  subnetTotal.textContent = subnet.total.toLocaleString();
  subnetMaskLabel.textContent = `MASK ${mask}`;
  renderBinary(subnet);

  if (subnet.prefix === 31) {
    subnetExplanation.textContent = "A /31 has exactly two addresses. Under RFC 3021 point-to-point rules, both are usable, so there is no separate broadcast host.";
  } else if (subnet.prefix === 32) {
    subnetExplanation.textContent = "A /32 represents one exact host route. Network, broadcast and the single usable address are the same value.";
  } else {
    subnetExplanation.textContent = `The first ${subnet.prefix} bits identify the network and the remaining ${32 - subnet.prefix} bits identify hosts. Usable hosts = ${subnet.total.toLocaleString()} total − network − broadcast.`;
  }
}

function calculate() {
  try {
    renderSubnet(parseCidr(subnetInput.value));
    subnetFeedback.textContent = "";
    subnetFeedback.className = "subnet-feedback";
  } catch (error) {
    subnetFeedback.textContent = error.message;
    subnetFeedback.className = "subnet-feedback is-error";
  }
}

function randomChallengeCidr() {
  const prefixOptions = [24, 25, 26, 27, 28, 29, 30, 31, 32];
  const prefix = prefixOptions[Math.floor(Math.random() * prefixOptions.length)];
  const hostBits = 32 - prefix;
  const maxNetwork = 2 ** Math.min(24, prefix);
  const randomPart = Math.floor(Math.random() * maxNetwork);
  const address = (randomPart << Math.max(0, hostBits)) >>> 0;
  return `${numberToIp(address)}/${prefix}`;
}

function stopTimer() {
  window.clearInterval(timerInterval);
  timerInterval = null;
  subnetTimer.classList.remove("is-running");
}

function startChallenge() {
  stopTimer();
  const cidr = randomChallengeCidr();
  challenge = { cidr, answer: parseCidr(cidr), startedAt: performance.now() };
  subnetPrompt.textContent = `Target: ${cidr} — enter its network and broadcast addresses.`;
  subnetAnswerNetwork.value = "";
  subnetAnswerBroadcast.value = "";
  subnetFeedback.textContent = "Timer running. Trust the bits.";
  subnetFeedback.className = "subnet-feedback";
  subnetSubmit.disabled = false;
  subnetStart.textContent = "New challenge";
  subnetTimer.textContent = "00:00.0";
  subnetTimer.classList.add("is-running");
  timerInterval = window.setInterval(updateTimer, 100);
  subnetAnswerNetwork.focus();
}

function submitChallenge() {
  if (!challenge) return;
  const elapsed = performance.now() - challenge.startedAt;
  const expectedNetwork = numberToIp(challenge.answer.network);
  const expectedBroadcast = numberToIp(challenge.answer.broadcast);
  const networkCorrect = subnetAnswerNetwork.value.trim() === expectedNetwork;
  const broadcastCorrect = subnetAnswerBroadcast.value.trim() === expectedBroadcast;

  stopTimer();
  if (networkCorrect && broadcastCorrect) {
    const points = Math.max(100, Math.round(1000 - elapsed / 10));
    score += points;
    bestTime = bestTime === null ? elapsed : Math.min(bestTime, elapsed);
    subnetScore.textContent = score.toLocaleString();
    subnetBest.textContent = formatTime(bestTime);
    subnetFeedback.textContent = `Correct — +${points} points in ${formatTime(elapsed)}.`;
    subnetFeedback.className = "subnet-feedback is-success";
    subnetSubmit.disabled = true;
  } else {
    subnetFeedback.textContent = `Not quite. Network: ${expectedNetwork} · Broadcast: ${expectedBroadcast}`;
    subnetFeedback.className = "subnet-feedback is-error";
    subnetSubmit.disabled = true;
  }
  renderSubnet(challenge.answer);
}

subnetCalculate.addEventListener("click", calculate);
subnetInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") calculate();
});
subnetStart.addEventListener("click", startChallenge);
subnetSubmit.addEventListener("click", submitChallenge);
[subnetAnswerNetwork, subnetAnswerBroadcast].forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") submitChallenge();
  });
});

calculate();
