/* ==========================================================
   THE OBSIDIAN ARCHIVE
   Edit the collections array below to manage your records.
   Images: place files in /images and use "images/filename.jpg".
   ========================================================== */

const collections = [
  {
    id: "OA-0001",
    name: "The Silent Room",
    category: "PLACE",
    image: "",
    description: "A place remembered in fragments. The available record contains no reliable account of its first discovery.",
    fields: [
      { label: "ORIGIN", value: "Unverified location" },
      { label: "DISCOVERED", value: "— / — / —" },
      { label: "SIGNIFICANCE", value: "Personal collection" }
    ],
    tags: ["SILENT", "LOCATION", "FRAGMENT"],
    note: "The room appears larger in photographs than it does in memory."
  },
  {
    id: "OA-0002",
    name: "Glass Reliquary",
    category: "OBJECT",
    image: "",
    description: "An object retained for its unusual form and the story attached to its acquisition. Its classification remains provisional.",
    fields: [
      { label: "MATERIAL", value: "Unknown / reflective" },
      { label: "ACQUIRED", value: "— / — / —" },
      { label: "CONDITION", value: "Preserved" }
    ],
    tags: ["OBJECT", "RARE", "PRESERVED"],
    note: "Do not confuse the reflection with the object itself."
  },
  {
    id: "OA-0003",
    name: "Unwritten Signal",
    category: "MEDIA",
    image: "",
    description: "A sound, image, or other piece of media that resists ordinary description. Replace this sample text with your own record.",
    fields: [
      { label: "FORMAT", value: "Digital" },
      { label: "CREATOR", value: "Unknown" },
      { label: "PERSONAL RATING", value: "Unmeasured" }
    ],
    tags: ["SIGNAL", "MEDIA", "UNRESOLVED"],
    note: "The signal was not present in the original file."
  },
  {
    id: "OA-0004",
    name: "Nocturne Specimen",
    category: "ART",
    image: "",
    description: "A visual record preserved for its atmosphere, composition, or emotional significance.",
    fields: [
      { label: "MEDIUM", value: "Visual work" },
      { label: "DATE", value: "Undocumented" },
      { label: "COLLECTION", value: "Private" }
    ],
    tags: ["ARTWORK", "NIGHT", "STUDY"],
    note: "A beautiful anomaly is still an anomaly."
  }
];

const $ = (selector) => document.querySelector(selector);
const screens = {
  home: $("#home-screen"),
  index: $("#index-screen"),
  detail: $("#detail-screen")
};
let currentRecordIndex = 0;
let filteredRecords = [...collections];
let transitionBusy = false;

function updateClock() {
  const now = new Date();
  $("#clock").textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map(n => String(n).padStart(2, "0")).join(":");
}
setInterval(updateClock, 1000);
updateClock();

const logs = [
  "RECORDING INITIALIZED...",
  "CHECKSUM VERIFIED // PARTIAL",
  "AN UNLISTED OBJECT HAS BEEN DETECTED",
  "ARCHIVE MEMORY: 98.7% AVAILABLE",
  "PLEASE DISREGARD UNFAMILIAR ENTRIES",
  "COLLECTION IS NEVER COMPLETE"
];
let logIndex = 0;
setInterval(() => {
  logIndex = (logIndex + 1) % logs.length;
  const log = $("#hero-log");
  if (log) {
    log.classList.remove("glitch");
    void log.offsetWidth;
    log.textContent = logs[logIndex];
    log.classList.add("glitch");
  }
  if (Math.random() > .7) $("#system-status").textContent = "SYSTEM " + (Math.random() > .5 ? "NOMINAL" : "OBSERVING");
}, 4200);

function showScreen(name) {
  Object.values(screens).forEach(screen => screen.classList.remove("active", "screen-enter"));
  screens[name].classList.add("active", "screen-enter");
  window.scrollTo({ top: 0, behavior: "instant" });
  $("#floating-menu").classList.remove("open");
  $("#floating-menu").setAttribute("aria-hidden", "true");
}

function transitionTo(name, label, callback) {
  if (transitionBusy) return;
  transitionBusy = true;
  const layer = $("#transition-layer");
  $("#transition-label").textContent = label;
  layer.className = "transition-layer active";
  window.setTimeout(() => {
    callback();
    layer.className = "transition-layer exit";
    window.setTimeout(() => {
      layer.className = "transition-layer";
      transitionBusy = false;
    }, 720);
  }, 620);
}

function enterIndex() {
  transitionTo("index", "RECONSTRUCTING DATABASE", () => {
    renderIndex();
    showScreen("index");
  });
}

function goHome() {
  transitionTo("home", "CLOSING ARCHIVE SESSION", () => showScreen("home"));
}

function renderIndex() {
  const search = $("#search-input").value.trim().toLowerCase();
  const category = $("#category-filter").value;
  const sort = $("#sort-select").value;
  filteredRecords = collections.map((record, index) => ({ ...record, _originalIndex: index }))
    .filter(record => {
      const matchesCategory = category === "all" || record.category === category;
      const haystack = [record.id, record.name, record.category, record.description, ...(record.tags || [])].join(" ").toLowerCase();
      return matchesCategory && haystack.includes(search);
    });
  if (sort === "name") filteredRecords.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "newest") filteredRecords.reverse();

  $("#result-count").textContent = String(filteredRecords.length).padStart(2, "0");
  const grid = $("#collection-grid");
  grid.innerHTML = "";
  $("#empty-state").hidden = filteredRecords.length !== 0;

  filteredRecords.forEach((record, i) => {
    const card = document.createElement("article");
    card.className = "record-card";
    card.style.setProperty("--i", i);
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${record.name}`);
    const imageMarkup = record.image
      ? `<img src="${escapeAttribute(record.image)}" alt="" loading="lazy">`
      : `<div class="placeholder-symbol" aria-hidden="true">O.A.</div>`;
    card.innerHTML = `
      <div class="card-image">${imageMarkup}<span class="card-id">${escapeHTML(record.id)}</span><span class="card-corner"></span></div>
      <div class="card-info"><div class="card-category">${escapeHTML(record.category || "UNCLASSIFIED")}</div>
      <h3>${escapeHTML(record.name)}</h3><p>${escapeHTML(record.description || "No description has been registered.")}</p><span class="card-arrow"></span></div>`;
    const open = () => openRecord(record._originalIndex);
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
    grid.appendChild(card);
  });
}

function openRecord(originalIndex) {
  currentRecordIndex = originalIndex;
  transitionTo("detail", "OPENING RECORD // " + collections[originalIndex].id, () => {
    renderDetail(originalIndex);
    showScreen("detail");
  });
}

function renderDetail(index) {
  const record = collections[index];
  $("#detail-class").textContent = record.category || "UNCLASSIFIED";
  $("#detail-id").textContent = record.id;
  $("#detail-title").innerHTML = `${escapeHTML(record.name).replace(/\s+/, "<br>")}<span class="title-period">.</span>`;
  $("#detail-description").textContent = record.description || "";
  $("#detail-figure").textContent = String(index + 1).padStart(3, "0");
  $("#detail-note").textContent = record.note || "No additional remarks.";
  const image = $("#detail-image");
  const placeholder = $("#image-placeholder");
  if (record.image) {
    image.src = record.image;
    image.alt = record.name;
    image.classList.add("visible");
    placeholder.style.display = "none";
    image.onerror = () => { image.classList.remove("visible"); placeholder.style.display = "grid"; };
  } else {
    image.removeAttribute("src");
    image.classList.remove("visible");
    placeholder.style.display = "grid";
  }
  $("#detail-tags").innerHTML = (record.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join("");
  $("#detail-fields").innerHTML = (record.fields || []).map(field => `
    <div class="field-row"><span>${escapeHTML(field.label)}</span><span>${escapeHTML(field.value)}</span></div>`).join("");
  $("#prev-button").disabled = index <= 0;
  $("#next-button").disabled = index >= collections.length - 1;
}

function moveRecord(direction) {
  const next = currentRecordIndex + direction;
  if (next < 0 || next >= collections.length) return;
  transitionTo("detail", direction > 0 ? "LOADING NEXT RECORD" : "RETRIEVING PREVIOUS RECORD", () => {
    currentRecordIndex = next;
    renderDetail(next);
    showScreen("detail");
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function escapeAttribute(value) { return escapeHTML(value); }

function populateCategories() {
  const categories = [...new Set(collections.map(item => item.category).filter(Boolean))].sort();
  const select = $("#category-filter");
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

$("#enter-button").addEventListener("click", enterIndex);
$("#back-button").addEventListener("click", () => {
  transitionTo("index", "REASSEMBLING INDEX", () => { renderIndex(); showScreen("index"); });
});
$("#prev-button").addEventListener("click", () => moveRecord(-1));
$("#next-button").addEventListener("click", () => moveRecord(1));
$("#search-input").addEventListener("input", renderIndex);
$("#category-filter").addEventListener("change", renderIndex);
$("#sort-select").addEventListener("change", renderIndex);
$("#menu-trigger").addEventListener("click", () => {
  const menu = $("#floating-menu");
  menu.classList.toggle("open");
  menu.setAttribute("aria-hidden", String(!menu.classList.contains("open")));
});
$("#menu-index").addEventListener("click", () => {
  if (screens.home.classList.contains("active")) enterIndex();
  else { $("#floating-menu").classList.remove("open"); showScreen("index"); }
});
document.querySelectorAll("[data-home]").forEach(button => button.addEventListener("click", event => {
  event.preventDefault();
  if (!screens.home.classList.contains("active")) goHome();
  else $("#floating-menu").classList.remove("open");
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") $("#floating-menu").classList.remove("open");
  if (screens.detail.classList.contains("active")) {
    if (event.key === "ArrowLeft") moveRecord(-1);
    if (event.key === "ArrowRight") moveRecord(1);
  }
});

populateCategories();
renderIndex();
