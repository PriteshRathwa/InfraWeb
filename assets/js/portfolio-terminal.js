const terminal = document.querySelector("#portfolio-terminal");
const terminalOutput = document.querySelector("#terminal-output");
const terminalForm = document.querySelector("#terminal-form");
const terminalInput = document.querySelector("#terminal-input");
const isGameArena = window.location.pathname.endsWith("subnet-arena.html");
const terminalWasRequested = new URLSearchParams(window.location.search).has("terminal");
let pendingExit = false;

if (terminalWasRequested) {
  terminal.classList.add("is-visible");
}

const terminalCommands = {
  help: () => ({ type: "help" }),
  whoami: () => ["prit_esh", "Network Engineer / System Administrator"],
  focus: () => ["Linux", "Networking", "Cloud / Azure", "Cybersecurity"],
  skills: () => {
    if (isGameArena) {
      window.location.href = "index.html?terminal=1#skill-tree";
    } else {
      terminal.classList.add("is-visible");
      window.location.hash = "skill-tree";
    }
    return ["Opening interactive skill tree..."];
  },
  projects: () => {
    if (isGameArena) {
      window.location.href = "index.html?terminal=1#projects";
    } else {
      terminal.classList.add("is-visible");
      window.location.hash = "projects";
    }
    return ["Mounting project archive..."];
  },
  games: () => {
    window.location.href = "subnet-arena.html?terminal=1";
    return ["Launching game arena..."];
  },
  home: () => {
    window.location.href = "index.html?terminal=1";
    return ["Returning to portfolio..."];
  },
  exit: () => {
    pendingExit = true;
    return ["Exit terminal mode and restore the terminal to its original position? [y/N]"];
  },
  confirmExit: () => {
    terminal.classList.remove("is-visible");
    window.history.replaceState({}, "", window.location.pathname + window.location.hash);
    return ["Terminal closed. Type the command again only when you want to reopen it."];
  },
  contact: () => [
    "Email: rathwapritesh0@gmail.com",
    "GitHub: github.com/Priteshrathwa",
    "LinkedIn: linkedin.com/in/pritesh-rathwa",
  ],
};

function appendLine(content, className = "") {
  const line = document.createElement("div");
  line.className = className;
  line.textContent = content;
  terminalOutput.append(line);
}

function appendCommand(command) {
  const line = document.createElement("div");
  line.className = "terminal-command";
  const prompt = document.createElement("span");
  prompt.className = "prompt";
  prompt.textContent = "prit@azure";
  line.append(prompt, document.createTextNode(`:~$ ${command}`));
  terminalOutput.append(line);
}

function appendHelp() {
  const heading = document.createElement("div");
  heading.className = "terminal-help-heading";
  heading.textContent = "Available commands";
  terminalOutput.append(heading);

  const commands = [
    ["help", "list available commands"],
    ["whoami", "show profile identity"],
    ["focus", "show current technical focus"],
    ["skills", "open the interactive skill tree"],
    ["projects", "jump to featured projects"],
    ["games", "open the networking game arena"],
    ["home", "return to the portfolio homepage"],
    ["contact", "show contact options"],
    ["exit", "close floating terminal mode"],
    ["clear", "clear terminal output"],
  ];
  const list = document.createElement("div");
  list.className = "terminal-help-list";

  commands.forEach(([name, description]) => {
    const row = document.createElement("div");
    row.className = "terminal-help-row";
    const commandName = document.createElement("span");
    commandName.className = "terminal-help-command";
    commandName.textContent = name;
    const commandDescription = document.createElement("span");
    commandDescription.className = "terminal-help-description";
    commandDescription.textContent = description;
    row.append(commandName, commandDescription);
    list.append(row);
  });
  terminalOutput.append(list);
}

function executeCommand(value) {
  const command = value.trim().toLowerCase();
  if (!command) return;

  if (pendingExit) {
    appendCommand(command);
    if (command === "y" || command === "yes") {
      pendingExit = false;
      terminalCommands.confirmExit().forEach((line) => appendLine(line));
    } else if (command === "n" || command === "no") {
      pendingExit = false;
      appendLine("Exit cancelled. Terminal remains active.", "terminal-note");
    } else {
      appendLine("Please answer y or n: Exit terminal mode? [y/N]", "terminal-error");
    }
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    return;
  }

  appendCommand(command);
  if (command === "clear") {
    terminalOutput.replaceChildren();
    return;
  }

  const handler = terminalCommands[command];
  if (!handler) {
    appendLine(`${command}: command not found. Type "help" for available commands.`, "terminal-error");
  } else if (command === "help") {
    appendHelp();
  } else {
    handler().forEach((line) => appendLine(line));
  }
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

terminalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  executeCommand(terminalInput.value);
  terminalInput.value = "";
});

terminal.addEventListener("click", () => terminalInput.focus());
