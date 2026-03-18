// Planet click → open modal
function giveFeedback(planet) {
  document.getElementById("feedbackModal").style.display = "flex";
  document.getElementById("planetName").innerText = planet + " Planet";
}

// Close modal
function closeModal() {
  document.getElementById("feedbackModal").style.display = "none";
}

// Select option
function selectOption(el) {
  document.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
  el.classList.add("selected");
}

// Info toggle
document.addEventListener("DOMContentLoaded", function () {
  const btn = document.getElementById("infoBtn");
  const box = document.getElementById("infoBox");

  btn.addEventListener("click", () => {
    box.classList.toggle("active");
  });
});