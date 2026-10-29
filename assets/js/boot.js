const bootScreen = document.querySelector("#boot-screen");
const skipButton = document.querySelector("#boot-skip");
const bootLines = [...document.querySelectorAll(".boot-line")];
const progressBar = document.querySelector("#boot-progress-bar");
const bootStatus = document.querySelector("#boot-status");
const bootDuration = 420;
const bootSeenKey = "portfolio-boot-seen";

let bootTimer;

function completeBoot() {
  window.clearTimeout(bootTimer);
  progressBar.style.width = "100%";
  bootStatus.textContent = "Startup complete — welcome.";
  bootScreen.classList.add("boot-screen--closing");
  bootScreen.addEventListener("transitionend", () => {
    bootScreen.hidden = true;
  }, { once: true });

  try {
    window.localStorage.setItem(bootSeenKey, "true");
  } catch (error) {
    console.warn("Unable to save boot sequence preference.", error);
  }
}

function startBoot() {
  bootLines.forEach((line, index) => {
    window.setTimeout(() => {
      line.classList.add("boot-line--visible");
      progressBar.style.width = `${((index + 1) / bootLines.length) * 100}%`;
      bootStatus.textContent = index === bootLines.length - 1
        ? "Startup complete — loading portfolio..."
        : `Running startup checks... ${index + 1}/${bootLines.length}`;
    }, index * bootDuration);
  });

  bootTimer = window.setTimeout(completeBoot, bootLines.length * bootDuration + 500);
}

skipButton.addEventListener("click", completeBoot);

let hasSeenBoot = false;

try {
  hasSeenBoot = window.localStorage.getItem(bootSeenKey) === "true";
} catch (error) {
  console.warn("Unable to read boot sequence preference.", error);
}

if (hasSeenBoot || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  completeBoot();
} else {
  startBoot();
}
