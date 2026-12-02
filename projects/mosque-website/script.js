const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const mosqueUpload = document.querySelector("#mosque-upload");
const mosqueUploadList = document.querySelector("#mosque-upload-list");
const today = new Date();

const weekdayNode = document.querySelector("#today-weekday");
const dateNode = document.querySelector("#today-date");

if (weekdayNode) {
  weekdayNode.textContent = new Intl.DateTimeFormat("en-KE", {
    weekday: "long"
  }).format(today).toUpperCase();
}

if (dateNode) {
  dateNode.textContent = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(today).toUpperCase();
}

if (menuButton && siteNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    siteNav.classList.toggle("open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      siteNav.classList.remove("open");
    }
  });
}

if (mosqueUpload && mosqueUploadList) {
  mosqueUpload.addEventListener("change", (event) => {
    const files = [...event.target.files];
    mosqueUploadList.innerHTML = files.map((file) => `<li>${file.name}</li>`).join("");
  });
}
