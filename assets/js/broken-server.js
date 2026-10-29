const incidents = [
  {
    title: "The silent port",
    clues: [
      "DNS resolves app.example.net to 20.42.18.7.",
      "The browser reports a connection timeout.",
      "The web service was deployed successfully this morning.",
    ],
    commands: [
      ["dig app.example.net", ";; ANSWER SECTION\napp.example.net. 300 IN A 20.42.18.7", true],
      ["systemctl status nginx", "● nginx.service - A high performance web server\n   Active: active (running)", false],
      ["ss -tulpn | grep :443", "tcp LISTEN 0 511 0.0.0.0:443 users:(('nginx',pid=812,fd=6))", true],
      ["sudo firewall-cmd --list-services", "cockpit dhcpv6-client ssh", true],
    ],
    diagnoses: [
      ["The DNS record is pointing to the wrong host.", false],
      ["Nginx is stopped and needs to be restarted.", false],
      ["The host firewall is blocking HTTPS traffic.", true],
      ["The TLS certificate has expired.", false],
    ],
    fix: "sudo firewall-cmd --permanent --add-service=https && sudo firewall-cmd --reload",
    explanation: "DNS resolves, Nginx is listening on 443, but the firewall service list does not include HTTPS. The application is healthy; the path to it is blocked.",
  },
  {
    title: "The expiring certificate",
    clues: [
      "HTTPS loads successfully in the browser.",
      "The monitoring alert says the certificate expires soon.",
      "Users have not reported a connectivity failure yet.",
    ],
    commands: [
      ["curl -Ik https://app.example.net", "HTTP/2 200\nserver: nginx\nstrict-transport-security: max-age=31536000", true],
      ["systemctl status nginx", "● nginx.service - A high performance web server\n   Active: active (running)", false],
      ["openssl s_client -connect app.example.net:443 2>/dev/null | openssl x509 -noout -dates", "notBefore=Oct 26 10:00:00 2025 GMT\nnotAfter=Oct 29 10:00:00 2026 GMT", true],
      ["dig app.example.net", ";; ANSWER SECTION\napp.example.net. 300 IN A 20.42.18.7", false],
    ],
    diagnoses: [
      ["The web server is down.", false],
      ["The certificate renewal process needs to run before expiry.", true],
      ["DNS needs to be changed to a new IP address.", false],
      ["Port 443 is blocked by the firewall.", false],
    ],
    fix: "sudo certbot renew --dry-run && sudo systemctl reload nginx",
    explanation: "HTTPS and Nginx are healthy. The certificate is valid right now, but its notAfter date is close, so renewal and a graceful reload are the correct preventive fix.",
  },
  {
    title: "The missing web process",
    clues: [
      "DNS resolves correctly to the server.",
      "Port 443 accepts no connection.",
      "The last deployment changed the Nginx configuration.",
    ],
    commands: [
      ["dig app.example.net", ";; ANSWER SECTION\napp.example.net. 300 IN A 20.42.18.7", true],
      ["ss -tulpn | grep :443", "grep: no matching processes found", true],
      ["systemctl status nginx", "× nginx.service - A high performance web server\n   Active: failed (Result: exit-code)", true],
      ["sudo firewall-cmd --list-services", "cockpit dhcpv6-client http https ssh", false],
    ],
    diagnoses: [
      ["Nginx failed to start after a configuration error.", true],
      ["The DNS record has not propagated yet.", false],
      ["The firewall is blocking the web ports.", false],
      ["The TLS certificate is about to expire.", false],
    ],
    fix: "sudo nginx -t && sudo systemctl restart nginx",
    explanation: "DNS and firewall access are present, but nothing listens on 443 and Nginx is failed. Validate the changed configuration, then restart the service.",
  },
  {
    title: "The broken name lookup",
    clues: [
      "The server responds when accessed by IP address.",
      "Users report that app.example.net cannot be found.",
      "The application and web service were not changed.",
    ],
    commands: [
      ["curl -I https://20.42.18.7", "HTTP/2 200\nserver: nginx\ncontent-type: text/html", true],
      ["dig app.example.net", ";; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN\n;; QUESTION SECTION:\n;app.example.net. IN A", true],
      ["cat /etc/resolv.conf", "nameserver 10.0.0.4\nsearch example.net", false],
      ["systemctl status nginx", "● nginx.service - A high performance web server\n   Active: active (running)", false],
    ],
    diagnoses: [
      ["The DNS record is missing or incorrect.", true],
      ["Nginx is refusing connections.", false],
      ["The server disk is full.", false],
      ["The TLS certificate has expired.", false],
    ],
    fix: "Create or restore the app.example.net A record, then verify with dig.",
    explanation: "The service answers by IP and Nginx is healthy, but DNS returns NXDOMAIN. The failure is name resolution, not the web server.",
  },
  {
    title: "The locked-out administrator",
    clues: [
      "The monitoring agent is healthy, but SSH access fails.",
      "The server was recently hardened after a security review.",
      "HTTPS remains available to customers.",
    ],
    commands: [
      ["nc -vz 20.42.18.7 443", "Connection to 20.42.18.7 443 port [tcp/https] succeeded!", false],
      ["nc -vz 20.42.18.7 22", "nc: connect to 20.42.18.7 port 22 (tcp/ssh): Connection refused", true],
      ["systemctl status sshd", "× sshd.service - OpenSSH server daemon\n   Active: failed (Result: exit-code)", true],
      ["journalctl -u sshd -n 20", "sshd: /etc/ssh/sshd_config line 42: Bad configuration option: AllowUserss", true],
    ],
    diagnoses: [
      ["The SSH daemon failed because of an invalid configuration directive.", true],
      ["The HTTPS certificate needs renewal.", false],
      ["The DNS record points to the wrong server.", false],
      ["The web application is using too much memory.", false],
    ],
    fix: "sudo sshd -t && sudo systemctl restart sshd",
    explanation: "HTTPS proves the host is reachable. SSH is refused because sshd failed, and the journal identifies a typo in sshd_config. Validate before restarting.",
  },
  {
    title: "The full-disk outage",
    clues: [
      "The website returns intermittent 500 errors.",
      "Nginx is running, but logs stopped updating.",
      "The issue appeared after a week of verbose access logging.",
    ],
    commands: [
      ["systemctl status nginx", "● nginx.service - A high performance web server\n   Active: active (running)", false],
      ["df -h /", "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        30G   30G     0 100% /", true],
      ["tail -n 3 /var/log/nginx/error.log", "write() failed (28: No space left on device)", true],
      ["free -h", "Mem: 7.7Gi 1.8Gi 4.9Gi  0.1Gi  0.9Gi  5.5Gi", false],
    ],
    diagnoses: [
      ["The root filesystem is full and Nginx cannot write logs.", true],
      ["The server has run out of memory.", false],
      ["The Nginx process is not running.", false],
      ["The DNS resolver is unavailable.", false],
    ],
    fix: "Rotate or archive old logs, free disk space, then verify with df -h.",
    explanation: "Nginx is active and memory is healthy, but the root filesystem is at 100%. The error log confirms writes fail because no disk space remains.",
  },
  {
    title: "The upstream timeout",
    clues: [
      "The reverse proxy returns a 504 Gateway Timeout.",
      "Static assets load, but the dashboard never finishes.",
      "The database host was restarted during maintenance.",
    ],
    commands: [
      ["curl -I https://app.example.net/assets/app.css", "HTTP/2 200\nserver: nginx\ncontent-type: text/css", false],
      ["curl -I https://app.example.net/api/health", "HTTP/2 504\nserver: nginx", true],
      ["systemctl status nginx", "● nginx.service - A high performance web server\n   Active: active (running)", false],
      ["curl -s http://10.0.2.15:8080/health", "curl: (7) Failed to connect to 10.0.2.15 port 8080: Connection refused", true],
    ],
    diagnoses: [
      ["The backend application is unavailable on the configured upstream.", true],
      ["The public DNS record is missing.", false],
      ["The static web server is stopped.", false],
      ["The TLS certificate is invalid.", false],
    ],
    fix: "Restore the backend service on 10.0.2.15:8080, then verify the health endpoint.",
    explanation: "Nginx serves static content and HTTPS is working. The API returns 504 because its upstream refuses connections, so the backend service needs attention.",
  },
];

const serverTitle = document.querySelector("#server-scenario-title");
const serverCase = document.querySelector("#server-case");
const serverScore = document.querySelector("#server-score");
const serverClues = document.querySelector("#server-clues");
const serverCommands = document.querySelector("#server-commands");
const serverOutput = document.querySelector("#server-output");
const serverDiagnoses = document.querySelector("#server-diagnoses");
const serverProgress = document.querySelector("#server-progress");
const serverSubmit = document.querySelector("#server-submit");
const serverNext = document.querySelector("#server-next");
const serverFeedback = document.querySelector("#server-feedback");

let incidentIndex = 0;
let selectedDiagnosis = null;
let checkedCommands = new Set();
let diagnosisScore = 0;

function renderIncident() {
  const incident = incidents[incidentIndex];
  selectedDiagnosis = null;
  checkedCommands = new Set();
  serverTitle.textContent = incident.title;
  serverCase.textContent = `${incidentIndex + 1}/${incidents.length}`;
  serverClues.innerHTML = incident.clues.map((clue) => `<li>${clue}</li>`).join("");
  serverCommands.innerHTML = incident.commands.map((command, index) => `
    <button class="server-command" type="button" data-command="${index}">
      <span>$</span>${command[0]}<span>run</span>
    </button>
  `).join("");
  serverDiagnoses.innerHTML = incident.diagnoses.map((diagnosis, index) => `
    <button class="server-diagnosis" type="button" data-diagnosis="${index}">${diagnosis[0]}</button>
  `).join("");
  serverOutput.textContent = "Select a diagnostic command to inspect its output.";
  serverProgress.textContent = `0/${incident.commands.filter((command) => command[2]).length} checks`;
  serverSubmit.disabled = true;
  serverNext.hidden = true;
  serverFeedback.textContent = "";
  serverFeedback.className = "subnet-feedback";

  serverCommands.querySelectorAll(".server-command").forEach((button) => {
    button.addEventListener("click", () => {
      const command = incident.commands[Number(button.dataset.command)];
      checkedCommands.add(Number(button.dataset.command));
      button.classList.add("is-selected");
      serverOutput.textContent = `${command[0]}\n\n${command[1]}`;
      const correctChecks = incident.commands.filter((item, index) => item[2] && checkedCommands.has(index)).length;
      serverProgress.textContent = `${correctChecks}/${incident.commands.filter((item) => item[2]).length} checks`;
      serverSubmit.disabled = !selectedDiagnosis;
    });
  });

  serverDiagnoses.querySelectorAll(".server-diagnosis").forEach((button) => {
    button.addEventListener("click", () => {
      serverDiagnoses.querySelectorAll(".server-diagnosis").forEach((node) => node.classList.remove("is-selected"));
      button.classList.add("is-selected");
      selectedDiagnosis = Number(button.dataset.diagnosis);
      serverSubmit.disabled = false;
    });
  });
}

function submitDiagnosis() {
  const incident = incidents[incidentIndex];
  const diagnosisCorrect = incident.diagnoses[selectedDiagnosis][1];
  const requiredChecks = incident.commands.reduce((total, command, index) => total + (command[2] && checkedCommands.has(index) ? 1 : 0), 0);
  const totalRequired = incident.commands.filter((command) => command[2]).length;
  const evidencePoints = Math.round((requiredChecks / totalRequired) * 300);
  const diagnosisPoints = diagnosisCorrect ? 700 : 0;
  diagnosisScore += diagnosisPoints + evidencePoints;
  serverScore.textContent = diagnosisScore.toLocaleString();
  serverDiagnoses.querySelectorAll(".server-diagnosis").forEach((button, index) => {
    button.disabled = true;
    if (incident.diagnoses[index][1]) button.classList.add("is-correct");
    if (index === selectedDiagnosis && !diagnosisCorrect) button.classList.add("is-wrong");
  });
  serverSubmit.disabled = true;
  serverFeedback.textContent = diagnosisCorrect
    ? `Correct diagnosis. +${diagnosisPoints + evidencePoints} points. Fix: ${incident.fix}`
    : `Diagnosis missed. The root cause was: ${incident.diagnoses.find((diagnosis) => diagnosis[1])[0]}`;
  serverFeedback.className = `subnet-feedback ${diagnosisCorrect ? "is-success" : "is-error"}`;
  serverOutput.textContent = `${incident.explanation}\n\nSuggested fix:\n${incident.fix}`;
  serverNext.hidden = false;
}

serverSubmit.addEventListener("click", submitDiagnosis);
serverNext.addEventListener("click", () => {
  incidentIndex = (incidentIndex + 1) % incidents.length;
  renderIncident();
});

renderIncident();
