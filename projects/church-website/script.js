const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const churchUpload = document.querySelector("#church-upload");
const churchUploadList = document.querySelector("#church-upload-list");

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

if (churchUpload && churchUploadList) {
  churchUpload.addEventListener("change", (event) => {
    const files = [...event.target.files];
    churchUploadList.innerHTML = files.map((file) => `<li>${file.name}</li>`).join("");
  });
}
