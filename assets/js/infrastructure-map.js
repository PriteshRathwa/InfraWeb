const infrastructureNodes = {
  internet: {
    title: "Public internet",
    role: "A visitor connects to the public IP of the Azure VM.",
    boundary: "Untrusted zone",
    ports: [["80/tcp", "HTTP request; redirected to HTTPS"], ["443/tcp", "Encrypted web traffic"]],
    flow: "Traffic first reaches the Azure network edge. Nothing is trusted just because it came from the internet.",
  },
  nsg: {
    title: "Azure Network Security Group",
    role: "The cloud-level policy filters traffic before it reaches the virtual machine.",
    boundary: "Azure perimeter",
    ports: [["80/tcp", "Allowed for redirect to HTTPS"], ["443/tcp", "Allowed for public web access"], ["Custom SSH/tcp", "Restricted administrative access"]],
    flow: "The NSG is the first gate: it removes unwanted traffic before the host firewall or application sees it.",
  },
  vm: {
    title: "Azure VM",
    role: "The virtual machine hosts the AlmaLinux operating system and the services below.",
    boundary: "Compute boundary",
    ports: [["Private interface", "10.0.0.24"], ["Public IP", "Azure-assigned endpoint"]],
    flow: "Only traffic permitted by the NSG is delivered to the VM network interface.",
  },
  firewalld: {
    title: "firewalld",
    role: "The host firewall applies a second, local policy to traffic arriving at the operating system.",
    boundary: "Host boundary",
    ports: [["80/tcp", "Open for HTTP redirect"], ["443/tcp", "Open for HTTPS"], ["Custom SSH/tcp", "Open only for administration"]],
    flow: "Defense in depth means a cloud rule alone is not enough: the host independently enforces its allowed services.",
  },
  nginx: {
    title: "Nginx",
    role: "Nginx terminates web connections, redirects HTTP, and serves the portfolio.",
    boundary: "Application layer",
    ports: [["80/tcp", "Returns 301 redirect to HTTPS"], ["443/tcp", "Serves the encrypted site"]],
    flow: "After both network controls allow the request, Nginx receives it and selects the correct virtual host.",
  },
  ssh: {
    title: "SSH administration",
    role: "SSH provides controlled command-line administration of the VM.",
    boundary: "Management plane",
    ports: [["Custom SSH/tcp", "Non-standard administrative port; source-restricted"]],
    flow: "SSH is separate from the public web path and listens on a non-standard port to reduce automated scans. It is for maintenance, not for serving visitor traffic.",
  },
  https: {
    title: "HTTPS / TLS",
    role: "The browser receives the portfolio over an encrypted TLS connection.",
    boundary: "Encrypted service",
    ports: [["443/tcp", "Public HTTPS endpoint"], ["TLS", "Certificate protects the session"]],
    flow: "The normal web path ends here: Internet → NSG → VM → firewalld → Nginx → HTTPS.",
  },
};

const infraDetail = document.querySelector("#infra-detail");
const infraToggle = document.querySelector("#https-redirect-toggle");
const infraNodes = document.querySelectorAll("[data-infra-node]");

function renderInfraDetail(key) {
  const node = infrastructureNodes[key];
  infraDetail.innerHTML = `
    <div class="infra-detail-grid">
      <div>
        <span class="packet-detail-kicker">${node.boundary}</span>
        <h4>${node.title}</h4>
        <p>${node.role}</p>
        <p class="infra-flow-copy"><strong>Flow:</strong> ${node.flow}</p>
      </div>
      <div>
        <span class="packet-detail-kicker">EXPOSED SURFACES</span>
        <div class="infra-ports">
          ${node.ports.map(([port, reason]) => `
            <div class="infra-port"><strong>${port}</strong><span>${reason}</span></div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function selectInfraNode(key) {
  infraNodes.forEach((node) => {
    const active = node.dataset.infraNode === key;
    node.classList.toggle("is-active", active);
    node.setAttribute("aria-pressed", active);
  });
  document.querySelectorAll(".infra-flow-line").forEach((line) => {
    line.classList.toggle("is-active", key === "internet" || key === "nsg" || key === "vm" || key === "firewalld" || key === "nginx" || key === "https");
  });
  renderInfraDetail(key);
}

infraNodes.forEach((node) => {
  node.addEventListener("click", () => selectInfraNode(node.dataset.infraNode));
});

infraToggle.addEventListener("change", () => {
  document.querySelector(".infra-map").classList.toggle("show-redirect", infraToggle.checked);
  if (infraToggle.checked) selectInfraNode("nginx");
});
