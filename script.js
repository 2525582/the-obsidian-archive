/*
  THE OBSIDIAN ARCHIVE
  Character data is managed in the `characters` array below.
  To add a character, copy one object and edit its values.
  Image paths can point to files inside the images/ folder.
*/

const characters = [
  {
    id: "001",
    name: "SAIONJI SHIORI",
    reading: "西園寺 詩織 / さいおんじ しおり",
    color: "#a83242",
    image: "images/shiori.jpg",
    quote: "「わたくしに不可能など、あるはずがありませんわ。」",
    appearance: "Glossy hair and finely composed features. She favours attire that carries unmistakable refinement and poise.",
    personality: "Proud and uncompromising, a perfectionist who hates to lose — and who never spares the effort required to win.",
    history: "Born heiress to the prestigious Saionji family. From childhood she was expected to be first-class in manners, learning, and every field, and she met that expectation through countless hours of effort. Others see a born-perfect heiress; in private, she hides a fiercely competitive side she shows to no one.",
    abilities: "Highly capable across academics, the arts, etiquette, and strategic thinking. Her greatest strengths are observation and analysis — she notices the smallest changes and habits in others. The skill she built through effort is her greatest weapon.",
    likes: "Black tea, reading, the moment effort is rewarded.",
    dislikes: "Compromise, discourtesy, losing.",
    relationships: "Rivals with HANAZONO IBARA, each keenly aware of the other. She is often thrown off by Ibara's free-spirited, elusive behaviour, and the two argue whenever they meet — yet she acknowledges Ibara's talent and ability more than anyone, and refuses ever to lose to him.",
    description: "THE PERFECTIONIST — the heiress who made perfection by effort.",
    status: "PRESERVED"
  },
  {
    id: "002",
    name: "HANAZONO IBARA",
    reading: "華園 棘薔薇 / はなぞの いばら",
    color: "#8e354b",
    image: "images/ibara.jpg",
    quote: "「ねえ、ボクのことをもっと知りたい？」",
    appearance: "Long golden hair falling nearly to his waist, with a large black ribbon tied at the back of his head. He wears a black school uniform. A strikingly beautiful, androgynous face.",
    personality: "A narcissist with absolute confidence in his own beauty, given to theatrical reactions and crying \"Oh Beautiful!!!!\" in his own distinctive English. Yet he never looks down on others: he praises beautiful things and hardworking people without reserve, and cannot leave someone in trouble alone. Expressive and easily delighted by praise, free-spirited and unhurried — and especially fond of teasing Shiori.",
    history: "Male, 17 years old, born September 5, 173 cm. Born into the Hanazono family and the centre of attention since childhood. The black ribbon is a keepsake of his late mother, who had wanted a daughter and raised him as a girl, letting his hair grow long. He is hopeless at tying the ribbon himself — it always comes out crooked and slips loose — and is secretly moved when someone else ties it neatly, though he hates admitting it. He will never replace it; it is his greatest treasure. Tired of being judged only on looks and behaviour, he believes his worth is not for others to decide, and quietly keeps polishing his own talents out of sight.",
    abilities: "Excellent insight and intuition; he reads other people's minds and the mood of a room with ease. Imaginative and adaptable, he solves problems in unexpected ways and turns his hand flexibly to things he has never tried before.",
    likes: "Sweet treats, pretty accessories, time at his own pace, interesting people, teasing Shiori.",
    dislikes: "Being tied down, boring time, being judged by looks alone, having his wishes ignored.",
    relationships: "Rivals with SAIONJI SHIORI, neither yielding an inch. He finds the perfectionist, ever-serious Shiori amusing and often provokes her on purpose — yet he rates her hardworking side and her ability highly, and understands her competitive nature better than anyone.",
    description: "THE ENIGMA — the beautiful one who answers to no one's measure.",
    status: "PRESERVED"
  }
];

const screens = {
  home: document.getElementById("home-screen"),
  collection: document.getElementById("collection-screen"),
  detail: document.getElementById("detail-screen")
};

const grid = document.getElementById("character-grid");
const searchInput = document.getElementById("character-search");
const curtain = document.querySelector(".transition-curtain");
const toast = document.getElementById("archive-toast");
let currentScreen = "home";
let currentCharacter = null;
let toastTimer = null;
let unlistedMode = false;

const $ = (id) => document.getElementById(id);
const safeText = (value, fallback = "No record available.") =>
  value && String(value).trim() ? String(value) : fallback;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function updateClock() {
  const now = new Date();
  const clock = $("collection-clock");
  if (clock) clock.textContent = `LOCAL TIME / ${now.toLocaleTimeString("en-GB", { hour12: false })}`;
}
setInterval(updateClock, 1000);
updateClock();
$("year").textContent = new Date().getFullYear();

function setScreen(name, direction = "open") {
  const oldScreen = screens[currentScreen];
  const newScreen = screens[name];
  if (!newScreen || currentScreen === name) return;

  const enter = () => {
    Object.values(screens).forEach((screen) => {
      screen.classList.remove("is-active", "is-leaving");
    });
    newScreen.classList.add("is-active");
    currentScreen = name;
    window.scrollTo({ top: 0, behavior: "instant" });
    curtain.classList.remove("active", "reverse");
    if (direction === "return") curtain.classList.add("reverse");
    else curtain.classList.add("active");
    setTimeout(() => curtain.classList.remove("active", "reverse"), 900);
  };

  if (oldScreen) {
    oldScreen.classList.add("is-leaving");
    setTimeout(enter, 330);
  } else {
    enter();
  }
}

function makeCard(character, index) {
  const button = document.createElement("button");
  button.className = "character-card";
  button.type = "button";
  button.style.animationDelay = `${Math.min(index * 75, 500)}ms`;
  button.style.setProperty("--card-color", character.color || "#9C8055");
  const art = document.createElement("div");
  art.className = "card-art";
  const number = document.createElement("span");
  number.className = "card-index";
  number.textContent = `NO. ${character.id || String(index + 1).padStart(3, "0")}`;
  art.appendChild(number);

  if (character.image) {
    const img = document.createElement("img");
    img.src = character.image;
    img.alt = `${character.name} portrait`;
    img.loading = "lazy";
    img.onerror = () => img.remove();
    art.appendChild(img);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "placeholder-word";
    placeholder.textContent = "PORTRAIT / PENDING";
    art.appendChild(placeholder);
  }

  const symbol = document.createElement("span");
  symbol.className = "card-symbol";
  symbol.textContent = "O.A.";
  art.appendChild(symbol);

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const name = document.createElement("span");
  name.className = "card-name";
  name.textContent = character.name;
  const color = document.createElement("i");
  color.className = "card-color";
  meta.append(name, color);

  const reading = document.createElement("div");
  reading.className = "card-reading";
  reading.textContent = character.reading || "READING UNRECORDED";
  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = safeText(character.description, "This record contains no summary.");
  const open = document.createElement("div");
  open.className = "card-open";
  open.innerHTML = "<span>OPEN EXHIBITION FILE</span>";

  button.append(art, meta, reading, description, open);
  button.addEventListener("click", () => openCharacter(character));
  return button;
}

function renderCollection(query = "") {
  grid.innerHTML = "";
  const normalized = query.trim().toLowerCase();
  const visible = characters.filter((character) => {
    if (unlistedMode && character.status !== "UNINDEXED") return false;
    if (!unlistedMode && character.status === "UNINDEXED") return false;
    const haystack = [character.name, character.reading, character.description, character.id].join(" ").toLowerCase();
    return haystack.includes(normalized);
  });

  $("character-count").textContent = String(visible.length).padStart(2, "0");
  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = unlistedMode
      ? "NO UNLISTED RECORDS FOUND. / OR PERHAPS THEY HAVE MOVED."
      : "NO MATCHING RECORDS. / THE ARCHIVE HAS NOT FORGOTTEN THIS ENTRY.";
    grid.appendChild(empty);
    return;
  }
  visible.forEach((character, index) => grid.appendChild(makeCard(character, index)));
}

function openCharacter(character) {
  currentCharacter = character;
  const accent = character.color || "#9C8055";
  document.documentElement.style.setProperty("--accent", accent);
  $("detail-id").textContent = character.id || "???";
  $("portrait-number").textContent = `NO. ${character.id || "???"}`;
  $("portrait-plate").textContent = character.id || "???";
  $("portrait-name").textContent = character.name || "UNKNOWN";
  $("detail-name").innerHTML = "";
  const words = safeText(character.name, "UNKNOWN").split(" ");
  const first = document.createElement("span");
  first.textContent = words.shift() || "UNKNOWN";
  const second = document.createElement("em");
  second.textContent = words.join(" ");
  $("detail-name").append(first, document.createElement("br"), second);
  $("detail-reading").textContent = character.reading || "読み仮名 / UNRECORDED";
  $("detail-quote").textContent = safeText(character.quote, "No statement has been archived.");
  $("detail-color-code").textContent = accent.toUpperCase();
  $("detail-color-swatch").style.background = accent;
  $("record-status").textContent = `STATUS : ${character.status || "PRESERVED"}`;

  const fields = ["appearance", "personality", "history", "abilities", "likes", "dislikes", "relationships"];
  fields.forEach((field) => {
    const element = $(`detail-${field}`);
    const value = character[field];
    const block = element.closest(".record-block, .mini-record");
    if (block) block.hidden = !value || !String(value).trim();
    element.textContent = value || "";
  });

  const image = $("detail-image");
  const placeholder = $("portrait-placeholder");
  image.classList.remove("loaded");
  image.removeAttribute("src");
  placeholder.style.display = "flex";
  if (character.image) {
    image.onload = () => {
      image.classList.add("loaded");
      placeholder.style.display = "none";
    };
    image.onerror = () => {
      image.classList.remove("loaded");
      placeholder.style.display = "flex";
    };
    image.src = character.image;
  }
  setScreen("detail", "open");
  if (Math.random() < 0.38) {
    setTimeout(() => {
      $("glitch-note").classList.remove("show");
      void $("glitch-note").offsetWidth;
      $("glitch-note").classList.add("show");
      document.body.classList.add("anomaly");
      setTimeout(() => document.body.classList.remove("anomaly"), 450);
    }, 1300 + Math.random() * 1700);
  }
}

$("enter-archive").addEventListener("click", () => {
  unlistedMode = false;
  renderCollection(searchInput.value);
  setScreen("collection", "open");
  if (Math.random() < .5) setTimeout(() => showToast("A RECORD HAS BEEN REVISED."), 1700);
});

$("back-to-collection").addEventListener("click", () => {
  unlistedMode = false;
  renderCollection(searchInput.value);
  setScreen("collection", "return");
  if (Math.random() < .45) setTimeout(() => showToast("THE ARCHIVE HAS NOTICED YOUR RETURN."), 1000);
});

document.querySelectorAll("[data-go='home']").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setScreen("home", "return");
  });
});

searchInput.addEventListener("input", () => renderCollection(searchInput.value));

$("show-unlisted").addEventListener("click", () => {
  unlistedMode = !unlistedMode;
  searchInput.value = "";
  renderCollection();
  showToast(unlistedMode ? "UNLISTED RECORDS EXPOSED." : "VISIBLE INDEX RESTORED.");
  $("show-unlisted").textContent = unlistedMode ? "[ RETURN TO INDEX ]" : "[ VIEW UNLISTED ]";
});

// Small, irregular archival anomalies. They are deliberately subtle and never block controls.
const anomalyMessages = [
  "A PAGE HAS BEEN TURNED SOMEWHERE.",
  "THIS RECORD HAS BEEN REVISED.",
  "A ROOM HAS BEEN ADDED.",
  "PLEASE DISREGARD THE PREVIOUS ENTRY.",
  "YOU HAVE ALREADY VISITED THIS PAGE."
];
setInterval(() => {
  if (document.hidden || currentScreen === "home" || Math.random() > .42) return;
  const message = anomalyMessages[Math.floor(Math.random() * anomalyMessages.length)];
  if (Math.random() > .55) {
    document.body.classList.add("anomaly");
    setTimeout(() => document.body.classList.remove("anomaly"), 420);
  } else {
    showToast(message);
  }
}, 14500);

renderCollection();
