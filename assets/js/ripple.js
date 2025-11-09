// Lightweight ripple effect for buttons
document.addEventListener("click", function (e) {
  const btn = e.target.closest(".btn");
  if (!btn) return;

  // ignore if ripple already in progress
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = e.clientX - rect.left - size / 2 + "px";
  ripple.style.top = e.clientY - rect.top - size / 2 + "px";

  btn.appendChild(ripple);
  setTimeout(() => {
    ripple.remove();
  }, 650);
});
