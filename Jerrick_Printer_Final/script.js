// JERRICK — Printer homepage
// Six real course projects are bundled under /projects.
// Physical keys remain blank; hover/focus tooltips help people navigate.

const projects = [
  {
    number: "01",
    title: "WALK\nJOURNAL",
    category: "PHOTO JOURNAL",
    description: "Seven stops through one New York City day, from my apartment elevator to school.",
    href: "projects/journal-walk/index.html",
    name: "Journal Walk"
  },
  {
    number: "02",
    title: "SPOTIFY\nWEB",
    category: "CSS GRID & FLEXBOX",
    description: "A Spotify-inspired interface using sidebars, playlists, music cards, and CSS layouts.",
    href: "projects/spotify-web/index.html",
    name: "Spotify Web"
  },
  {
    number: "03",
    title: "DEEP\nDIVE",
    category: "INTERACTIVE SCENE",
    description: "An underwater scene where each click takes the viewer farther into the deep.",
    href: "projects/deep-dive/index.html",
    name: "Deep Dive"
  },
  {
    number: "04",
    title: "COOKBOOK:\nWAFERS",
    category: "INTERACTIVE RECIPE",
    description: "A step-by-step recipe for communion wafers with kneading, dividing, and baking.",
    href: "projects/cookbook-wafers/index.html",
    name: "Cookbook: Wafers"
  },
  {
    number: "05",
    title: "NEW YORK:\nBEFORE & AFTER",
    category: "THREE INTERVIEWS",
    description: "Justin, Long, and Tony share three different experiences of everyday life in New York.",
    href: "projects/interview/index.html",
    name: "New York: Before & After"
  },
  {
    number: "06",
    title: "DWELL.\nTHE OUTDOOR ISSUE",
    category: "EDITORIAL WEBSITE",
    description: "A print magazine translated into an editorial website with a homepage and two article views.",
    href: "projects/dwell-magazine/index.html",
    name: "Dwell Magazine"
  }
];

const stage = document.getElementById("printerStage");
const machine = document.getElementById("machine");
const windowEl = document.getElementById("paperWindow");
const receipt = document.getElementById("receipt");
const shredLayer = document.getElementById("shredLayer");
const numberEl = document.getElementById("receiptNumber");
const titleEl = document.getElementById("receiptTitle");
const categoryEl = document.getElementById("receiptCategory");
const descriptionEl = document.getElementById("receiptDescription");
const linkEl = document.getElementById("projectLink");
const announcement = document.getElementById("announcement");
const projectKeys = [...document.querySelectorAll(".project-key")];
const shredKey = document.getElementById("shredButton");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let active = null;
let currentHeight = 0;
let mode = "idle";          // idle | printing | ready | shredding
let transitionID = 0;       // cancels earlier print requests
let scheduled = 0;

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function pulse(button) {
  button.classList.add("is-pressed");
  setTimeout(() => button.classList.remove("is-pressed"), 170);
}

function setSelected(index) {
  projectKeys.forEach((key, i) => {
    key.setAttribute("aria-pressed", String(i === index));
  });
}

function fillReceipt(project) {
  numberEl.textContent = `OUTPUT NO. ${project.number}`;
  titleEl.textContent = project.title;
  categoryEl.textContent = `${project.number} / ${project.category}`;
  descriptionEl.textContent = project.description;
  linkEl.href = project.href;
  linkEl.setAttribute("aria-label", `View ${project.name}, opens in a new tab`);
}

function machineHeight() {
  return machine.getBoundingClientRect().height;
}

function setReveal(height, immediate = false) {
  const h = Math.max(0, height);
  currentHeight = h;
  const metalHeight = machineHeight();
  const paperTop = metalHeight * 0.768;

  stage.style.setProperty("--slot-top", `${paperTop}px`);
  stage.style.height = `${Math.max(metalHeight + 22, paperTop + h + 40)}px`;

  if (immediate) {
    windowEl.style.transition = "none";
  }
  windowEl.style.height = `${h}px`;

  if (immediate) {
    // Flush style before restoring the transition.
    void windowEl.offsetHeight;
    windowEl.style.transition = "";
  }
}

function prepareSheet(index) {
  const project = projects[index];
  fillReceipt(project);
  windowEl.style.opacity = "1";
  windowEl.setAttribute("aria-hidden", "false");
  linkEl.tabIndex = 0;
  setSelected(index);
  // The content has a natural height; no part is cut off on a narrow screen.
  return Math.ceil(receipt.scrollHeight);
}

async function printProject(index) {
  if (mode === "shredding") return;

  pulse(projectKeys[index]);
  const id = ++transitionID;
  mode = "printing";

  // Retract the previous sheet before a different file is printed.
  if (currentHeight > 0) {
    windowEl.style.transition = "height .38s cubic-bezier(.43,.05,.75,.65)";
    setReveal(0);
    await wait(reducedMotion.matches ? 20 : 405);
    if (id !== transitionID) return;
    windowEl.style.transition = "";
  }

  active = index;
  const h = prepareSheet(index);
  announcement.textContent = `Printing ${projects[index].name}.`;
  setReveal(0, true);

  // A small visible lip appears first, then the whole receipt advances.
  await wait(reducedMotion.matches ? 10 : 70);
  if (id !== transitionID) return;
  setReveal(Math.min(h, Math.max(12, h * .065)));

  await wait(reducedMotion.matches ? 10 : 160);
  if (id !== transitionID) return;

  setReveal(h);
  await wait(reducedMotion.matches ? 10 : 1210);
  if (id !== transitionID) return;
  mode = "ready";
  announcement.textContent = `${projects[index].name} printed. View the project link, or press the red key to shred.`;
}

// The split paper is built from narrow HTML slices of the actual printed receipt.
// These are visual copies, not additional links.
function makePaperStrips(height) {
  shredLayer.innerHTML = "";
  shredLayer.classList.add("is-visible");
  shredLayer.style.height = `${height}px`;

  const count = window.innerWidth < 550 ? 10 : 16;
  const width = shredLayer.getBoundingClientRect().width;
  const sw = width / count;
  const pieces = [];

  for (let i = 0; i < count; i++) {
    const strip = document.createElement("div");
    strip.className = "paper-strip";
    strip.style.left = `${sw * i}px`;
    strip.style.width = `${sw + .4}px`;
    strip.style.height = `${height}px`;
    strip.style.zIndex = "1";

    const inner = document.createElement("div");
    inner.className = "strip-inner";
    inner.style.width = `${width}px`;
    inner.style.left = `${-sw * i}px`;
    inner.style.height = `${receipt.scrollHeight}px`;

    const content = receipt.cloneNode(true);
    content.removeAttribute("id");
    content.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
    content.style.minHeight = `${receipt.scrollHeight}px`;
    content.style.width = `${width}px`;
    inner.appendChild(content);
    strip.appendChild(inner);

    shredLayer.appendChild(strip);
    pieces.push(strip);
  }

  // Intact paper overlays the strips; revealing them from the bottom
  // makes it look like the paper is cut progressively upward.
  const topCover = document.createElement("div");
  topCover.className = "uncut-paper";
  Object.assign(topCover.style, {
    position: "absolute",
    inset: "0 0 auto 0",
    height: `${height}px`,
    overflow: "hidden",
    zIndex: "2",
    background: "#fffefb",
    clipPath: "inset(0 0 0% 0)"
  });

  const full = receipt.cloneNode(true);
  full.removeAttribute("id");
  full.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
  full.style.width = `${width}px`;
  topCover.appendChild(full);
  shredLayer.appendChild(topCover);

  return { pieces, topCover };
}

async function shredPaper() {
  pulse(shredKey);

  // Nothing printed yet? Still allow a tactile button press.
  if (active === null || mode === "idle" || mode === "shredding") return;

  ++transitionID;
  mode = "shredding";
  announcement.textContent = "Shredding current project sheet.";
  setSelected(-1);
  linkEl.tabIndex = -1;

  const startHeight = currentHeight;
  const retractedHeight = Math.round(startHeight * .80);

  // 1. Roll some paper back toward the slot.
  windowEl.style.transition = "height .51s cubic-bezier(.43,.05,.75,.65)";
  setReveal(retractedHeight);
  await wait(reducedMotion.matches ? 15 : 530);
  windowEl.style.transition = "";

  // 2. Cut the physical sheet upward while leaving the printer fixed.
  const { pieces, topCover } = makePaperStrips(retractedHeight);
  windowEl.style.opacity = "0";

  let coverAnimation = null;
  if (!reducedMotion.matches && topCover.animate) {
    coverAnimation = topCover.animate([
      { clipPath: "inset(0 0 0% 0)" },
      { clipPath: "inset(0 0 100% 0)" }
    ], { duration: 640, easing: "cubic-bezier(.41,.01,.31,1)", fill: "forwards" });
    await coverAnimation.finished.catch(() => {});
  } else {
    await wait(10);
  }
  if (coverAnimation) coverAnimation.cancel();
  topCover.remove();

  // 3. The independent paper strips rotate and fall at slightly different speeds.
  const motions = pieces.map((piece, i) => {
    const drift = Math.sin(i * 1.79) * 28;
    const twist = Math.sin(i * 2.21 + .8) * 18;
    if (reducedMotion.matches || !piece.animate) {
      piece.style.opacity = "0";
      return Promise.resolve();
    }
    const animation = piece.animate([
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
      { transform: `translate(${drift * .45}px, 34px) rotate(${twist * .3}deg)`, opacity: .95, offset: .3 },
      { transform: `translate(${drift}px, ${140 + (i % 5) * 20}px) rotate(${twist}deg)`, opacity: 0 }
    ], {
      duration: 790 + (i % 4) * 65,
      delay: i * 25,
      easing: "cubic-bezier(.30,.11,.55,1)",
      fill: "forwards"
    });
    return animation.finished.catch(() => {});
  });

  await Promise.all(motions);

  // 4. Back to the blank machine, ready to print another project.
  shredLayer.innerHTML = "";
  shredLayer.classList.remove("is-visible");
  windowEl.style.opacity = "1";
  windowEl.setAttribute("aria-hidden", "true");
  linkEl.tabIndex = -1;
  active = null;
  setReveal(0, true);
  mode = "idle";
  announcement.textContent = "Paper shredded. Select another black button to print a project.";
}

// Buttons are real links to six actual pages bundled with this directory.
projectKeys.forEach((button, i) => {
  button.addEventListener("click", () => printProject(i));
});
shredKey.addEventListener("click", shredPaper);

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  const number = Number(event.key);
  if (number >= 1 && number <= 6) {
    event.preventDefault();
    printProject(number - 1);
  }
  if (event.key === "Escape") {
    event.preventDefault();
    shredPaper();
  }
});

// Responsive updates keep the paper anchored to the slot after resizing.
function updateLayout() {
  if (scheduled) cancelAnimationFrame(scheduled);
  scheduled = requestAnimationFrame(() => {
    const height = active !== null && mode !== "shredding"
      ? Math.ceil(receipt.scrollHeight)
      : currentHeight;
    setReveal(height, true);
    if (mode === "idle") {
      setReveal(0, true);
    }
    scheduled = 0;
  });
}

window.addEventListener("resize", updateLayout);
window.addEventListener("load", updateLayout);
setSelected(-1);
linkEl.tabIndex = -1;
windowEl.setAttribute("aria-hidden", "true");
setReveal(0, true);
