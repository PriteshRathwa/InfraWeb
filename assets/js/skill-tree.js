const skillTreeData = [
  {
    id: "networking",
    label: "NETWORKING",
    color: "#62d9ff",
    skills: [
      ["TCP/IP & OSI Model", "Practiced", "Foundation for troubleshooting network communication.", "Cisco Networking Labs"],
      ["IPv4 Subnetting & VLSM", "Practiced", "Address planning and subnet design for lab topologies.", "Cisco Networking Labs"],
      ["VLANs & 802.1Q Trunking", "Built in a lab", "Segmented networks and trunk links in Packet Tracer.", "Cisco Networking Labs"],
      ["Static Routing", "Built in a lab", "Configured routes across multi-router lab topologies.", "Cisco Networking Labs"],
      ["DNS & DHCP", "Built in a lab", "Worked with core address and name-resolution services.", "Windows Server Lab"],
      ["Wireshark", "Practiced", "Inspected packets to understand and troubleshoot traffic.", "SOC & Monitoring Lab"],
      ["Cisco Packet Tracer", "Built in a lab", "Designed and troubleshot CCNA-focused network topologies.", "Cisco Networking Labs"],
      ["Network Troubleshooting", "Practiced", "A structured approach to isolating connectivity issues.", "Infrastructure labs"],
    ],
  },
  {
    id: "systems",
    label: "SYSTEM ADMINISTRATION",
    color: "#6ee7b7",
    skills: [
      ["Linux Administration", "Practiced", "Managed services, users, permissions and troubleshooting on Linux.", "Azure Linux Web Server"],
      ["Windows Server 2022", "Built in a lab", "Built an enterprise-style Windows infrastructure lab.", "Windows Server & Active Directory Lab"],
      ["Active Directory", "Built in a lab", "Created users, groups and permissions in an AD environment.", "Windows Server & Active Directory Lab"],
      ["User & Group Management", "Built in a lab", "Applied access control concepts across server systems.", "Windows Server & Active Directory Lab"],
      ["File Permissions", "Practiced", "Worked with Linux and Windows permission models.", "Infrastructure labs"],
      ["Backup & Recovery", "Built in a lab", "Tested recovery scenarios in a virtual server environment.", "Windows Server & Active Directory Lab"],
      ["Nginx & Web Hosting", "Built in a lab", "Hosted and served this portfolio through Nginx.", "Azure Linux Web Server"],
      ["Virtualization", "Built in a lab", "Used virtual machines to build repeatable infrastructure labs.", "Windows Server & Active Directory Lab"],
    ],
  },
  {
    id: "cloud",
    label: "CLOUD & INFRASTRUCTURE",
    color: "#9b8cff",
    skills: [
      ["Microsoft Azure", "Practiced", "Used Azure services to host and manage infrastructure.", "Azure Linux Web Server"],
      ["Azure VM Deployment", "Built in a lab", "Deployed an AlmaLinux VM for this portfolio.", "Azure Linux Web Server"],
      ["Network Security Groups", "Built in a lab", "Configured cloud-level traffic controls for a web server.", "Azure Linux Web Server"],
      ["Linux Web Server Hosting", "Built in a lab", "Ran a production-style Nginx web server on Linux.", "Azure Linux Web Server"],
      ["HTTPS & TLS Certificates", "Built in a lab", "Configured HTTPS with automated certificate renewal.", "Azure Linux Web Server"],
      ["Firewalls", "Built in a lab", "Worked with host and cloud firewall controls.", "Azure Linux Web Server"],
      ["Infrastructure Monitoring", "Practiced", "Monitored services, logs and system health across lab systems.", "SOC & Monitoring Lab"],
    ],
  },
  {
    id: "security",
    label: "SECURITY & MONITORING",
    color: "#ff6b81",
    skills: [
      ["SSH Hardening", "Built in a lab", "Applied safer remote administration practices on Linux.", "Azure Linux Web Server"],
      ["Wazuh", "Built in a lab", "Explored endpoint and security event monitoring.", "SOC & Monitoring Lab"],
      ["Splunk", "Built in a lab", "Searched and analyzed logs from lab systems.", "SOC & Monitoring Lab"],
      ["Log Analysis", "Practiced", "Used events and patterns to investigate system activity.", "SOC & Monitoring Lab"],
      ["Nmap", "Practiced", "Performed network discovery in controlled lab environments.", "CyberAuditX"],
      ["Incident Investigation", "Currently learning", "Building a repeatable process for investigating alerts.", "SOC & Monitoring Lab"],
      ["Security Fundamentals", "Practiced", "Applying foundational security concepts to infrastructure.", "SOC & Monitoring Lab"],
    ],
  },
  {
    id: "automation",
    label: "AUTOMATION & TOOLS",
    color: "#72a8ff",
    skills: [
      ["Bash Scripting", "Practiced", "Automated small Linux administration and setup tasks.", "Azure Linux Web Server"],
      ["PowerShell", "Practiced", "Used scripting concepts in Windows administration workflows.", "Windows Server & Active Directory Lab"],
      ["Python Network Automation", "Built in a lab", "Automated network-device access, multi-device tasks, backups, configuration validation and comparisons.", "NetDevOps Learning Journey"],
      ["Netmiko, Paramiko & NAPALM", "Built in a lab", "Practiced Python libraries for network-device connections and automation workflows.", "NetDevOps Learning Journey"],
      ["Ansible for Networks", "Built in a lab", "Worked with inventories, network modules, templates, variables, backups and multi-router automation.", "NetDevOps Learning Journey"],
      ["RESTCONF & NETCONF", "Built in a lab", "Explored network programmability through REST APIs and model-driven interfaces.", "NetDevOps Learning Journey"],
      ["Git & GitHub", "Practiced", "Versioned projects and maintained a public portfolio.", "Portfolio"],
      ["Troubleshooting Automation", "Currently learning", "Exploring ways to make repeatable checks faster.", "Infrastructure labs"],
    ],
  },
  {
    id: "learning",
    label: "CURRENT LEARNING",
    color: "#ffb86b",
    skills: [
      ["CCNA Preparation", "Currently learning", "Continuing structured study of networking fundamentals.", "Cisco Networking Labs"],
      ["Network Automation", "Currently learning", "Continuing a 56-day learning track; 25 days are complete across Python automation, Ansible and network APIs.", "NetDevOps Learning Journey"],
      ["NetDevOps Fundamentals", "Currently learning", "Combining network operations, automation and programmable interfaces through practical labs.", "NetDevOps Learning Journey"],
    ],
  },
];

const treeStage = document.querySelector("#skill-tree-stage");
const treeLines = document.querySelector("#skill-tree-lines");
const treePanel = document.querySelector("#skill-tree-panel");
const treeReset = document.querySelector("#skill-tree-reset");
const treeCore = document.querySelector("#skill-tree-core");

function renderCategory(category) {
  const categoryElement = document.createElement("article");
  categoryElement.className = "tree-category";
  categoryElement.dataset.category = category.id;
  categoryElement.style.setProperty("--category-color", category.color);
  categoryElement.innerHTML = `
    <button class="tree-category-button" type="button" aria-expanded="false">
      <small>${category.skills.length} NODES</small>
      <strong>${category.label}</strong>
      <span aria-hidden="true">+</span>
    </button>
    <ul class="tree-skills">
      ${category.skills.map((skill, index) => `
        <li>
          <button class="tree-skill" type="button" data-category="${category.id}" data-skill="${index}">
            ${skill[0]}
          </button>
        </li>
      `).join("")}
    </ul>
  `;
  treeStage.append(categoryElement);
}

function getPoint(element) {
  const stageRect = treeStage.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - stageRect.left + rect.width / 2,
    y: rect.top - stageRect.top + rect.height / 2,
  };
}

function drawLines() {
  treeLines.replaceChildren();
  const corePoint = getPoint(treeCore);

  document.querySelectorAll(".tree-category").forEach((categoryElement) => {
    const category = skillTreeData.find((item) => item.id === categoryElement.dataset.category);
    const categoryButton = categoryElement.querySelector(".tree-category-button");
    const categoryPoint = getPoint(categoryButton);
    const branch = document.createElementNS("http://www.w3.org/2000/svg", "line");
    branch.classList.add("branch-line");
    branch.dataset.category = category.id;
    branch.style.setProperty("--branch-color", category.color);
    branch.setAttribute("x1", corePoint.x);
    branch.setAttribute("y1", corePoint.y);
    branch.setAttribute("x2", categoryPoint.x);
    branch.setAttribute("y2", categoryPoint.y);
    treeLines.append(branch);

    categoryElement.querySelectorAll(".tree-skill").forEach((skillButton) => {
      const skillPoint = getPoint(skillButton);
      const skillLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
      skillLine.classList.add("branch-line", "skill-connector");
      skillLine.dataset.category = category.id;
      skillLine.dataset.skill = skillButton.dataset.skill;
      skillLine.style.setProperty("--branch-color", category.color);
      skillLine.setAttribute("x1", categoryPoint.x);
      skillLine.setAttribute("y1", categoryPoint.y);
      skillLine.setAttribute("x2", skillPoint.x);
      skillLine.setAttribute("y2", skillPoint.y);
      treeLines.append(skillLine);
    });
  });
}

function showPanel(category, skill, categoryElement) {
  treePanel.style.setProperty("--category-color", category.color);
  treePanel.innerHTML = `
    <div class="tree-panel-content">
      <span class="tree-panel-kicker">${category.label}</span>
      <h3>${skill[0]}</h3>
      <span class="tree-panel-status">${skill[1]}</span>
      <p>${skill[2]}</p>
      <div class="tree-panel-meta">
        <div><strong>RELATED LAB / PROJECT</strong>${skill[3]}</div>
        <div><strong>PATH</strong>${category.skills.indexOf(skill) + 1} of ${category.skills.length} nodes</div>
      </div>
    </div>
  `;
  document.querySelectorAll(".tree-skill.is-selected").forEach((node) => node.classList.remove("is-selected"));
  categoryElement.querySelector(`[data-skill="${category.skills.indexOf(skill)}"]`).classList.add("is-selected");
}

function setCategoryState(categoryId, forceActive = false) {
  const categoryElement = document.querySelector(`[data-category="${categoryId}"].tree-category`);
  let active;
  if (forceActive) {
    categoryElement.classList.add("is-active");
    active = true;
  } else {
    active = categoryElement.classList.toggle("is-active");
  }
  document.querySelectorAll(".tree-category").forEach((node) => {
    if (node !== categoryElement && active) {
      node.classList.remove("is-active");
      node.querySelector(".tree-category-button").setAttribute("aria-expanded", "false");
      node.querySelector(".tree-category-button span").textContent = "+";
    }
  });
  categoryElement.querySelector(".tree-category-button").setAttribute("aria-expanded", active);
  categoryElement.querySelector(".tree-category-button span").textContent = active ? "−" : "+";
  document.querySelectorAll(".skill-tree-lines line").forEach((line) => {
    line.classList.toggle("is-active", line.dataset.category === categoryId);
  });
  document.querySelectorAll(".tree-category").forEach((node) => {
    if (node !== categoryElement) node.classList.toggle("is-dimmed", active);
  });
}

function resetTree() {
  document.querySelectorAll(".tree-category").forEach((category) => {
    category.classList.remove("is-active", "is-dimmed");
    category.querySelector(".tree-category-button").setAttribute("aria-expanded", "false");
    category.querySelector(".tree-category-button span").textContent = "+";
  });
  document.querySelectorAll(".skill-tree-lines line").forEach((line) => line.classList.remove("is-active"));
  treePanel.innerHTML = `
    <div class="tree-panel-empty">
      <span class="panel-terminal">./inspect --skill</span>
      <h3>Choose a node</h3>
      <p>Click a category to highlight its branch, or select a skill for its current status and practical context.</p>
    </div>
  `;
}

skillTreeData.forEach(renderCategory);
drawLines();

document.querySelectorAll(".tree-category-button").forEach((button) => {
  button.addEventListener("click", () => setCategoryState(button.closest(".tree-category").dataset.category));
});

document.querySelectorAll(".tree-skill").forEach((button) => {
  button.addEventListener("click", () => {
    const category = skillTreeData.find((item) => item.id === button.dataset.category);
    const categoryElement = button.closest(".tree-category");
    setCategoryState(category.id, true);
    showPanel(category, category.skills[Number(button.dataset.skill)], categoryElement);
  });
});

treeReset.addEventListener("click", resetTree);
treeCore.addEventListener("click", resetTree);
window.addEventListener("resize", drawLines);