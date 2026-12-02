const SELECTION_STORAGE_KEY = "reelshelf-selection-v1";
const DEFAULT_GENRES = ["Action", "Adventure", "Animation", "Comedy", "Drama", "Horror", "Romance", "Science Fiction", "Thriller", "TV Series"];

let catalogue = null;
let activeGenre = "All genres";
let selection = readSelection();

function readSelection() {
  try {
    const value = JSON.parse(localStorage.getItem(SELECTION_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function safeHttpsUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function safeLocalImageUrl(value) {
  if (typeof value !== "string" || !value.trim() || value.startsWith("/") || value.includes("..")) return null;
  try {
    const url = new URL(value, document.baseURI);
    return url.origin === location.origin ? url.href : null;
  } catch {
    return null;
  }
}

function addText(parent, tagName, text, className) {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

function persistSelection() {
  try {
    localStorage.setItem(SELECTION_STORAGE_KEY, JSON.stringify(selection));
  } catch (error) {
    console.error("Could not save the local selection:", error);
    document.getElementById("order-status").textContent =
      "Your browser could not save this selection. Keep a copy of the details before leaving.";
  }
}

function availableGenres() {
  const configured = Array.isArray(catalogue.genres) ? catalogue.genres : [];
  const used = Array.isArray(catalogue.titles)
    ? catalogue.titles.map((item) => item.genre).filter((genre) => typeof genre === "string")
    : [];
  return [...new Set([...configured, ...used])].sort((a, b) => a.localeCompare(b));
}

function renderFilters() {
  const container = document.getElementById("genre-filters");
  container.replaceChildren();
  const genres = ["All genres", ...availableGenres()];

  for (const genre of genres) {
    const button = addText(container, "button", genre, "filter-button");
    button.type = "button";
    button.classList.toggle("active", genre === activeGenre);
    button.setAttribute("aria-pressed", String(genre === activeGenre));
    button.addEventListener("click", () => {
      activeGenre = genre;
      renderFilters();
      renderTitles();
    });
  }
}

function matchesQuery(item, query) {
  return [item.title, item.genre, item.format, item.summary]
    .some((value) => typeof value === "string" && value.toLowerCase().includes(query));
}

function getVisibleTitles() {
  const query = document.getElementById("search").value.trim().toLowerCase();
  const sort = document.getElementById("sort").value;
  const titles = Array.isArray(catalogue.titles) ? catalogue.titles.filter((item) =>
    item && typeof item.id === "string" &&
    typeof item.title === "string" &&
    (activeGenre === "All genres" || item.genre === activeGenre) &&
    matchesQuery(item, query)
  ) : [];

  if (sort === "title") titles.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "newest") titles.sort((a, b) => Number(b.releaseYear || 0) - Number(a.releaseYear || 0));
  if (sort === "featured") titles.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  return titles;
}

function canOfferPublicDownload(item) {
  return item.publiclyDownloadable === true &&
    Boolean(item.licenseName) &&
    Boolean(safeHttpsUrl(item.licenseUrl)) &&
    Boolean(safeHttpsUrl(item.downloadUrl));
}

function renderTitles() {
  const grid = document.getElementById("title-grid");
  const titles = getVisibleTitles();
  grid.replaceChildren();
  document.getElementById("results-count").textContent =
    `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;

  if (titles.length === 0) {
    addText(grid, "p", "No titles match this search. Try another genre or search term.", "empty-state");
    return;
  }

  for (const item of titles) {
    const card = document.createElement("article");
    card.className = "title-card";
    const poster = document.createElement("div");
    poster.className = "poster";
    const posterUrl = safeLocalImageUrl(item.posterImage);
    if (posterUrl) {
      const image = document.createElement("img");
      image.className = "poster-image";
      image.src = posterUrl;
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove(), {once: true});
      poster.appendChild(image);
    }
    addText(poster, "span", item.demoOnly === true ? "SAMPLE LISTING" : "SHOP CATALOGUE", "poster-label");
    addText(poster, "h3", item.title);
    card.appendChild(poster);

    const info = document.createElement("div");
    info.className = "title-info";
    const meta = document.createElement("div");
    meta.className = "title-meta";
    addText(meta, "span", typeof item.genre === "string" ? item.genre : "Uncategorised", "pill");
    addText(meta, "span", typeof item.format === "string" ? item.format : "Title", "pill");
    if (Number.isInteger(Number(item.releaseYear))) addText(meta, "span", String(item.releaseYear), "pill");
    info.appendChild(meta);
    addText(info, "p", typeof item.summary === "string" ? item.summary : "");

    const actions = document.createElement("div");
    actions.className = "title-actions";
    const isInSelection = selection.includes(item.id);
    const orderButton = addText(actions, "button", isInSelection ? "In your selection" : "Add to selection", "small-button");
    orderButton.type = "button";
    orderButton.disabled = isInSelection;
    orderButton.title = item.demoOnly === true
      ? "This sample can be shortlisted but cannot be ordered."
      : "";
    orderButton.addEventListener("click", () => addToSelection(item.id));

    const providerUrl = safeHttpsUrl(item.watchUrl);
    if (providerUrl) {
      const provider = addText(actions, "a", "Licensed provider", "small-button");
      provider.href = providerUrl;
      provider.target = "_blank";
      provider.rel = "noopener noreferrer";
    }
    info.appendChild(actions);

    if (item.priceKsh !== null && item.priceKsh !== "" && Number.isFinite(Number(item.priceKsh))) {
      addText(info, "strong", `${catalogue.currency || "KES"} ${Number(item.priceKsh).toLocaleString()}`);
    }

    if (item.demoOnly === true) {
      addText(info, "small", "Sample only — replace with a title the shop may legally offer.", "license-note");
    } else if (canOfferPublicDownload(item)) {
      const download = addText(info, "a", `Free download · ${item.licenseName}`, "license-note");
      download.href = safeHttpsUrl(item.downloadUrl);
      download.target = "_blank";
      download.rel = "noopener noreferrer";
      download.title = "The shop must retain proof that this licence allows redistribution.";
    } else if (item.publiclyDownloadable === true) {
      addText(info, "small", "Download hidden until an HTTPS link and redistribution licence are recorded.", "license-note");
    } else {
      addText(info, "small", "Order availability is confirmed by the shop.", "license-note");
    }

    card.appendChild(info);
    grid.appendChild(card);
  }
}

function addToSelection(id) {
  if (!catalogue.titles.some((item) => item.id === id)) return;
  if (!selection.includes(id)) selection.push(id);
  persistSelection();
  renderSelection();
  renderTitles();
}

function renderSelection() {
  const container = document.getElementById("selection-list");
  container.replaceChildren();
  const items = selection
    .map((id) => catalogue.titles.find((item) => item.id === id))
    .filter(Boolean);

  document.getElementById("selection-count").textContent = String(items.length);
  const hasOnlyRealTitles = items.length > 0 && items.every((item) => item.demoOnly !== true);
  const canSendRequest = hasOnlyRealTitles && Boolean(configuredContact());
  document.getElementById("request-order").disabled = !canSendRequest;
  document.getElementById("copy-selection").disabled = items.length === 0;

  if (items.length === 0) {
    addText(container, "p", "Your selection is empty. Add a licensed title from the catalogue.", "empty-state");
    return;
  }

  const list = document.createElement("div");
  list.className = "selection-list";
  for (const item of items) {
    const row = document.createElement("div");
    row.className = "selection-item";
    const details = document.createElement("div");
    addText(details, "strong", item.title);
    const description = item.demoOnly === true
      ? `${item.format || "Title"} · SAMPLE ONLY — not available to order`
      : `${item.format || "Title"} · ${item.genre || "Genre not set"}`;
    addText(details, "p", description);
    row.appendChild(details);
    const removeButton = addText(row, "button", "Remove");
    removeButton.type = "button";
    removeButton.addEventListener("click", () => {
      selection = selection.filter((value) => value !== item.id);
      persistSelection();
      renderSelection();
      renderTitles();
    });
    list.appendChild(row);
  }
  container.appendChild(list);
  if (!hasOnlyRealTitles) {
    document.getElementById("order-status").textContent =
      "Sample titles can be shortlisted, but cannot be ordered. Replace them with verified, rights-cleared shop listings first.";
  } else if (!configuredContact()) {
    document.getElementById("order-status").textContent =
      "The shop has not configured its order email or WhatsApp number yet.";
  }
}

function configuredContact() {
  if (typeof catalogue.whatsappNumber === "string" && /^\d{8,15}$/.test(catalogue.whatsappNumber)) {
    return {type: "whatsapp", value: catalogue.whatsappNumber};
  }
  if (typeof catalogue.contactEmail === "string" &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(catalogue.contactEmail)) {
    return {type: "email", value: catalogue.contactEmail};
  }
  return null;
}

function orderSummary() {
  const items = selection
    .map((id) => catalogue.titles.find((item) => item.id === id))
    .filter(Boolean);
  return [
    `Hello ${catalogue.shopName || "shop"},`,
    "",
    "I would like to enquire about:",
    ...items.map((item) => `- ${item.title} (${item.format || "title"})`),
    "",
    "Please confirm availability, price, format, and lawful delivery options."
  ].join("\n");
}

function sendOrderRequest() {
  const items = selection
    .map((id) => catalogue.titles.find((item) => item.id === id))
    .filter(Boolean);
  if (items.length === 0 || items.some((item) => item.demoOnly === true)) {
    document.getElementById("order-status").textContent =
      "Sample titles cannot be ordered. Replace them with verified, rights-cleared shop listings first.";
    return;
  }
  const contact = configuredContact();
  if (!contact) {
    document.getElementById("order-status").textContent =
      "The shop has not configured an order email or WhatsApp number yet.";
    return;
  }
  const message = orderSummary();
  if (contact.type === "whatsapp") {
    window.open(`https://wa.me/${contact.value}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  } else {
    window.location.href =
      `mailto:${contact.value}?subject=${encodeURIComponent("Film and series order enquiry")}&body=${encodeURIComponent(message)}`;
  }
}

async function copySelection() {
  try {
    await navigator.clipboard.writeText(orderSummary());
    document.getElementById("order-status").textContent = "Selection details copied.";
  } catch (error) {
    console.error("Could not copy selection details:", error);
    document.getElementById("order-status").textContent =
      "Copy is unavailable in this browser. Select the titles and ask the shop directly.";
  }
}

function renderUpdates() {
  const container = document.getElementById("news-grid");
  container.replaceChildren();
  const updates = Array.isArray(catalogue.updates) ? catalogue.updates : [];
  if (updates.length === 0) {
    addText(container, "p", "No shop updates have been published yet.", "empty-state");
    return;
  }

  for (const update of updates.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))) {
    if (!update || typeof update.title !== "string") continue;
    const card = document.createElement("article");
    card.className = "news-card";
    if (typeof update.date === "string") {
      const time = addText(card, "time", update.date);
      time.dateTime = update.date;
    }
    addText(card, "h3", update.title);
    addText(card, "p", typeof update.summary === "string" ? update.summary : "");
    const source = safeHttpsUrl(update.sourceUrl);
    if (source) {
      const link = addText(card, "a", "Official source");
      link.href = source;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    container.appendChild(card);
  }
}

async function loadCatalogue() {
  try {
    const response = await fetch("catalog.json", {cache: "no-store"});
    if (!response.ok) throw new Error(`Catalogue returned ${response.status}`);
    catalogue = await response.json();
    if (!catalogue || !Array.isArray(catalogue.titles)) {
      throw new Error("Catalogue data is missing its titles list");
    }

    if (typeof catalogue.shopName === "string" && catalogue.shopName) {
      document.title = `${catalogue.shopName} | Film & Series Shop`;
      document.querySelectorAll(".brand").forEach((brand) => {
        brand.lastChild.textContent = ` ${catalogue.shopName}`;
      });
    }
    renderFilters();
    renderTitles();
    renderUpdates();
    renderSelection();
  } catch (error) {
    console.error("Could not load movie shop catalogue:", error);
    document.getElementById("results-count").textContent = "Catalogue unavailable";
    document.getElementById("title-grid").replaceChildren();
    addText(
      document.getElementById("title-grid"),
      "p",
      "The shop catalogue could not be loaded. Start this site through its local preview launcher or check its published HTTPS address.",
      "empty-state"
    );
    document.getElementById("news-grid").replaceChildren();
    addText(document.getElementById("news-grid"), "p", "Shop updates could not be loaded.", "empty-state");
    document.getElementById("request-order").disabled = true;
    document.getElementById("copy-selection").disabled = true;
  }
}

document.getElementById("search").addEventListener("input", renderTitles);
document.getElementById("sort").addEventListener("change", renderTitles);
document.getElementById("request-order").addEventListener("click", sendOrderRequest);
document.getElementById("copy-selection").addEventListener("click", copySelection);
document.getElementById("clear-selection").addEventListener("click", () => {
  selection = [];
  persistSelection();
  renderSelection();
  renderTitles();
});

loadCatalogue();
