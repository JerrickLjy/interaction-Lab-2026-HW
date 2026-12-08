let kneadCount = 0;
let flatCount = 0;

function goTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

function kneadDough() {
  if (kneadCount < 3) {
    kneadCount++;
    document.getElementById("dough").className = "dough smooth" + kneadCount;
    document.getElementById("kneadText").textContent = kneadCount + " / 3";
  }

  if (kneadCount === 3) {
    document.getElementById("kneadText").textContent = "SMOOTH DOUGH ✓";
    document.getElementById("divideButton").classList.remove("hidden");
  }
}

function divideFour() {
  let area = document.getElementById("portionArea");
  area.innerHTML = "";

  for (let i = 0; i < 4; i++) {
    area.innerHTML += '<div class="portion"></div>';
  }

  document.getElementById("divideOnce").classList.add("hidden");
  document.getElementById("divideAgain").classList.remove("hidden");
}

function makeSixteen() {
  let area = document.getElementById("portionArea");
  area.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    area.innerHTML += '<div class="wafer"></div>';
  }

  createFlattenWafers();
  document.getElementById("divideAgain").classList.add("hidden");
  document.getElementById("flattenButton").classList.remove("hidden");
}

function createFlattenWafers() {
  let area = document.getElementById("waferArea");
  area.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    let wafer = document.createElement("div");
    wafer.className = "wafer";
    wafer.addEventListener("click", flattenWafer);
    area.appendChild(wafer);
  }
}

function flattenWafer(event) {
  let wafer = event.target;

  if (!wafer.classList.contains("flat")) {
    wafer.classList.add("flat");
    flatCount++;
    document.getElementById("flatCount").textContent = flatCount + " / 16 flattened";
  }

  if (flatCount === 16) {
    document.getElementById("flatCount").textContent = "16 WAFERS READY ✓";
    document.getElementById("crossButton").classList.remove("hidden");
  }
}

function startCrossStep() {
  document.getElementById("crossStep").classList.remove("hidden");

  let area = document.getElementById("crossArea");
  area.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    let wafer = document.createElement("div");
    wafer.className = "wafer flat";
    wafer.addEventListener("click", function () {
      wafer.classList.toggle("crossed");
    });
    area.appendChild(wafer);
  }

  createFinalWafers();
  goTo("crossStep");
}

function createFinalWafers() {
  let area = document.getElementById("finalWafers");
  area.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    let wafer = document.createElement("div");
    wafer.className = "wafer flat";
    area.appendChild(wafer);
  }
}

function animateTimer(callback) {
  let display = document.getElementById("timer");
  let times = ["03:00", "02:00", "01:00", "00:00"];
  let index = 0;

  display.textContent = times[index];

  let interval = setInterval(function () {
    index++;

    if (index < times.length) {
      display.textContent = times[index];
    } else {
      clearInterval(interval);
      callback();
    }
  }, 600);
}

function startBake() {
  document.getElementById("bakeButton").classList.add("hidden");
  document.getElementById("bake").classList.add("hot");

  animateTimer(function () {
    document.getElementById("flipButton").classList.remove("hidden");
  });
}

function flipWafers() {
  document.getElementById("timer").textContent = "FLIPPED ✓";
  document.getElementById("flipButton").classList.add("hidden");
  document.getElementById("bakeAgainButton").classList.remove("hidden");
}

function startSecondBake() {
  document.getElementById("bakeAgainButton").classList.add("hidden");
  document.getElementById("timer").textContent = "03:00";

  animateTimer(function () {
    document.getElementById("timer").textContent = "DONE ✓";
    document.getElementById("doneButton").classList.remove("hidden");
  });
}
