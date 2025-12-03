const sidebar = document.getElementById("sidebar");
const toggle = document.getElementById("menuToggle");
toggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");

    toggle.textContent = sidebar.classList.contains("open") ? "✖" : "☰";
});

document.getElementById("map").addEventListener("click", () => {
    if (window.innerWidth < 850) {
        sidebar.classList.remove("open");
        toggle.textContent = "☰";
    }
});
