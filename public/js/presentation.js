let currentSlide = 1;
const totalSlides = document.querySelectorAll(".slide").length;
document.getElementById("totalSlides").textContent = totalSlides;

function showSlide(n) {
  const slides = document.querySelectorAll(".slide");
  if (n < 1) n = 1;
  if (n > totalSlides) n = totalSlides;
  currentSlide = n;

  slides.forEach((s) => s.classList.remove("active"));
  slides[currentSlide - 1].classList.add("active");

  document.getElementById("currentSlide").textContent = currentSlide;
  document.getElementById("progress").style.width =
    (currentSlide / totalSlides) * 100 + "%";
  document.getElementById("prevBtn").disabled = currentSlide === 1;
  document.getElementById("nextBtn").disabled = currentSlide === totalSlides;
  window.location.hash = "slide-" + currentSlide;
}

function nextSlide() {
  showSlide(currentSlide + 1);
}
function prevSlide() {
  showSlide(currentSlide - 1);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
    e.preventDefault();
    nextSlide();
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    prevSlide();
  } else if (e.key === "Home") {
    showSlide(1);
  } else if (e.key === "End") {
    showSlide(totalSlides);
  }
});

function handleHash() {
  const match = window.location.hash.match(/slide-(\d+)/);
  if (match) showSlide(parseInt(match[1]));
}

window.addEventListener("load", () => {
  handleHash();
  if (!window.location.hash) showSlide(1);
});
window.addEventListener("hashchange", handleHash);

// Touch support for mobile
let touchStartX = 0;
document.addEventListener(
  "touchstart",
  (e) => (touchStartX = e.changedTouches[0].screenX)
);
document.addEventListener("touchend", (e) => {
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
});
