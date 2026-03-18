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

let selectedFeedbackType = "";
let currentPlanet = "";

const planetDescriptions = {
  "Library": "Share feedback about concentration, productivity, and the study environment.",
  "Open Area": "Share feedback about collaboration, comfort, and how useful the space feels for students.",
  "Classroom": "Share feedback about teaching quality, focus, interaction, and the learning experience."
};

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

  alert(
    `Feedback submitted for ${currentPlanet} Planet\n\nType: ${selectedFeedbackType}\nDetails: ${extraText || "No extra details"}`
  );

  closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
  }
});