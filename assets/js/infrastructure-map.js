const infrastructureNodes = {
  internet: {
    title: "Public internet",
    role: "A visitor starts a public web request.",
    boundary: "Untrusted zone",
    ports: [["80/tcp", "HTTP request; redirected to HTTPS"], ["443/tcp", "Encrypted web traffic"]],
    flow: "Public web traffic is routed through Cloudflare before it reaches the Azure origin. SSH bypasses Cloudflare only; it still passes through Azure NSG and firewalld.",
  },
  cloudflare: {
    title: "Cloudflare",
    role: "Cloudflare acts as the public edge proxy for web traffic and helps mitigate DDoS traffic before requests reach Azure.",
    boundary: "Web edge",
    ports: [["80/tcp", "HTTP web requests; redirect behavior depends on edge/origin configuration"], ["443/tcp", "Proxied HTTPS web requests"]],
    flow: "Web traffic follows Internet → Cloudflare → Azure NSG. SSH is not proxied through Cloudflare; it follows the separate restricted admin route.",
  },
  nsg: {
    title: "Azure Network Security Group",
    role: "The cloud-level policy filters traffic before it reaches the virtual machine.",
    boundary: "Azure perimeter",
    ports: [["80/tcp", "Web traffic allowed for HTTP-to-HTTPS handling"], ["443/tcp", "Web traffic allowed from Cloudflare"], ["Custom SSH/tcp", "Administrative access restricted by NSG rules"]],
    flow: "The NSG filters both proxied web traffic and the separate SSH admin path before traffic reaches the VM.",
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
    flow: "SSH bypasses Cloudflare but still passes through the Azure NSG and firewalld on its custom, source-restricted port. It is for maintenance, not visitor traffic.",
  },
  https: {
    title: "HTTPS / TLS",
    role: "The browser receives the portfolio over an encrypted TLS connection.",
    boundary: "Encrypted service",
    ports: [["443/tcp", "Public HTTPS endpoint"], ["TLS", "Certificate protects the session"]],
    flow: "The web path ends here: Internet → Cloudflare → NSG → VM → firewalld → Nginx → HTTPS.",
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
    const webPathNodes = ["internet", "cloudflare", "nsg", "vm", "firewalld", "nginx", "https"];
    line.classList.toggle("is-active", webPathNodes.includes(key));
  });
  document.querySelector(".infra-admin-route").classList.toggle("is-active", key === "nsg" || key === "ssh");
  document.querySelector(".infra-admin-entry").classList.toggle("is-active", key === "internet" || key === "nsg" || key === "ssh");
  document.querySelector(".infra-ssh-vm-route").classList.toggle("is-active", key === "ssh" || key === "vm");
  renderInfraDetail(key);
}

infraNodes.forEach((node) => {
  node.addEventListener("click", () => selectInfraNode(node.dataset.infraNode));
});

infraToggle.addEventListener("change", () => {
  document.querySelector(".infra-map").classList.toggle("show-redirect", infraToggle.checked);
  if (infraToggle.checked) selectInfraNode("nginx");
});
