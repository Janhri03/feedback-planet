const infoBtn = document.getElementById("infoBtn");
const infoBox = document.getElementById("infoBox");
const feedbackModal = document.getElementById("feedbackModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const planetName = document.getElementById("planetName");
const planetDescription = document.getElementById("planetDescription");
const planetButtons = document.querySelectorAll(".planet");
const optionButtons = document.querySelectorAll(".option");
const submitFeedbackBtn = document.getElementById("submitFeedbackBtn");
const feedbackText = document.getElementById("feedbackText");

const positiveCountEl = document.getElementById("positiveCount");
const suggestionCountEl = document.getElementById("suggestionCount");
const negativeCountEl = document.getElementById("negativeCount");
const healthScoreNumber = document.getElementById("healthScoreNumber");
const healthFill = document.getElementById("healthFill");
const featureSummary = document.getElementById("featureSummary");
const planetStage = document.getElementById("planetStage");
const planetStageText = document.getElementById("planetStageText");

let selectedFeedbackType = "";
let currentPlanet = "";

const planetDescriptions = {
  "Library": "Quiet study environments and individual focus spaces",
  "Open Area": "Open collaboration areas and shared social learning zones",
  "Classroom": "Teaching spaces, learning experience, and classroom comfort"
};

const STORAGE_KEY = "feedbackPlanetData";

const defaultData = {
  "Library": { positive: 0, suggestion: 0, negative: 0, entries: [] },
  "Open Area": { positive: 0, suggestion: 0, negative: 0, entries: [] },
  "Classroom": { positive: 0, suggestion: 0, negative: 0, entries: [] }
};

let feedbackData = loadData();

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultData);

  try {
    const parsed = JSON.parse(raw);
    return {
      "Library": parsed["Library"] || structuredClone(defaultData["Library"]),
      "Open Area": parsed["Open Area"] || structuredClone(defaultData["Open Area"]),
      "Classroom": parsed["Classroom"] || structuredClone(defaultData["Classroom"])
    };
  } catch {
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackData));
}

function getPlanetVisualElements(planetNameText) {
  const btn = document.querySelector(`.planet[data-planet="${planetNameText}"]`);
  return {
    button: btn,
    plants: btn.querySelector(".plants"),
    buildings: btn.querySelector(".buildings"),
    cracks: btn.querySelector(".cracks")
  };
}

function renderPlanetDecor() {
  planetButtons.forEach((planetBtn) => {
    const planet = planetBtn.dataset.planet;
    const data = feedbackData[planet];
    const { plants, buildings, cracks } = getPlanetVisualElements(planet);

    plants.innerHTML = "";
    buildings.innerHTML = "";
    cracks.innerHTML = "";

    const plantCount = Math.min(data.positive, 6);
    const buildingCount = Math.min(data.suggestion, 5);
    const crackCount = Math.min(data.negative, 5);

    for (let i = 0; i < plantCount; i++) {
      const plant = document.createElement("div");
      plant.className = "plant-item";
      plant.style.left = `${10 + i * 16}px`;
      plant.style.bottom = `${8 + (i % 2) * 4}px`;
      plants.appendChild(plant);
    }

    for (let i = 0; i < buildingCount; i++) {
      const building = document.createElement("div");
      building.className = "building-item";
      building.style.left = `${12 + i * 18}px`;
      building.style.height = `${18 + (i % 3) * 8}px`;
      buildings.appendChild(building);
    }

    const crackPositions = [
      { left: 28, top: 28, height: 28, rotate: -16 },
      { left: 54, top: 18, height: 32, rotate: 8 },
      { left: 68, top: 46, height: 22, rotate: -24 },
      { left: 36, top: 60, height: 24, rotate: 22 },
      { left: 82, top: 66, height: 18, rotate: -6 }
    ];

    for (let i = 0; i < crackCount; i++) {
      const crack = document.createElement("div");
      crack.className = "crack-item";
      crack.style.left = `${crackPositions[i].left}px`;
      crack.style.top = `${crackPositions[i].top}px`;
      crack.style.height = `${crackPositions[i].height}px`;
      crack.style.transform = `rotate(${crackPositions[i].rotate}deg)`;
      cracks.appendChild(crack);
    }
  });
}

function getHealthScore(data) {
  const score = (data.positive * 12) + (data.suggestion * 6) - (data.negative * 10);
  return Math.max(0, Math.min(100, score));
}

function getStage(score) {
  if (score >= 75) {
    return {
      title: "Thriving",
      text: "This planet is flourishing with strong feedback and growth."
    };
  }
  if (score >= 40) {
    return {
      title: "Developing",
      text: "Growing with potential and showing signs of improvement."
    };
  }
  if (score >= 15) {
    return {
      title: "Emerging",
      text: "Still in progress and needs more support from feedback."
    };
  }
  return {
    title: "Starting Out",
    text: "This planet is just beginning its journey."
  };
}

function getFeatureSummary(data) {
  const parts = [];

  if (data.positive > 0) {
    parts.push(`${data.positive} plant${data.positive > 1 ? "s" : ""} growing from positive feedback`);
  }
  if (data.suggestion > 0) {
    parts.push(`${data.suggestion} building${data.suggestion > 1 ? "s" : ""} added from suggestions`);
  }
  if (data.negative > 0) {
    parts.push(`${data.negative} crack${data.negative > 1 ? "s" : ""} showing areas that need work`);
  }

  if (parts.length === 0) {
    return "No feedback yet. Be the first to share!";
  }

  return parts.join(" • ");
}

function updateModalStats(planet) {
  const data = feedbackData[planet];
  const health = getHealthScore(data);
  const stage = getStage(health);

  positiveCountEl.textContent = data.positive;
  suggestionCountEl.textContent = data.suggestion;
  negativeCountEl.textContent = data.negative;

  healthScoreNumber.textContent = health;
  healthFill.style.width = `${health}%`;

  planetStage.textContent = stage.title;
  planetStageText.textContent = stage.text;

  featureSummary.textContent = getFeatureSummary(data);
}

infoBtn.addEventListener("click", () => {
  infoBox.classList.toggle("active");
  infoBtn.classList.toggle("active");
});

planetButtons.forEach((planetBtn) => {
  planetBtn.addEventListener("click", () => {
    currentPlanet = planetBtn.dataset.planet;
    openModal(currentPlanet);
  });
});

function openModal(planet) {
  planetName.textContent = `${planet} Planet`;
  planetDescription.textContent = planetDescriptions[planet] || "Share feedback about your experience.";
  feedbackModal.classList.add("show");
  selectedFeedbackType = "";
  feedbackText.value = "";
  optionButtons.forEach((btn) => btn.classList.remove("selected"));
  updateModalStats(planet);
}

function closeModal() {
  feedbackModal.classList.remove("show");
}

closeModalBtn.addEventListener("click", closeModal);

feedbackModal.addEventListener("click", (e) => {
  if (e.target === feedbackModal) {
    closeModal();
  }
});

optionButtons.forEach((option) => {
  option.addEventListener("click", () => {
    optionButtons.forEach((btn) => btn.classList.remove("selected"));
    option.classList.add("selected");
    selectedFeedbackType = option.dataset.type;
  });
});

submitFeedbackBtn.addEventListener("click", () => {
  const extraText = feedbackText.value.trim();

  if (!selectedFeedbackType) {
    alert("Please select a feedback type first.");
    return;
  }

  const planetData = feedbackData[currentPlanet];

  if (selectedFeedbackType === "Positive") {
    planetData.positive += 1;
  } else if (selectedFeedbackType === "Suggestion") {
    planetData.suggestion += 1;
  } else if (selectedFeedbackType === "Needs Work") {
    planetData.negative += 1;
  }

  planetData.entries.push({
    type: selectedFeedbackType,
    text: extraText,
    createdAt: new Date().toISOString()
  });

  saveData();
  renderPlanetDecor();
  updateModalStats(currentPlanet);

  selectedFeedbackType = "";
  feedbackText.value = "";
  optionButtons.forEach((btn) => btn.classList.remove("selected"));

  alert(`Feedback submitted for ${currentPlanet} Planet.`);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
  }
});

renderPlanetDecor();