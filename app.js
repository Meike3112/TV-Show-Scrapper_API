// TVmaze ist die einzige Datenquelle dieser kleinen App.
const API_BASE = "https://api.tvmaze.com";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#show-query");
const searchButton = document.querySelector("#search-button");
const statusMessage = document.querySelector("#status");
const resultsSection = document.querySelector("#results-section");
const showResults = document.querySelector("#show-results");
const episodesSection = document.querySelector("#episodes-section");
const episodesHeading = document.querySelector("#episodes-heading");
const episodeSeasons = document.querySelector("#episode-seasons");
const searchTab = document.querySelector("#search-tab");
const favoritesTab = document.querySelector("#favorites-tab");
const searchPanel = document.querySelector("#search-panel");
const favoritesPanel = document.querySelector("#favorites-panel");
const favoritesCount = document.querySelector("#favorites-count");
const favoriteResults = document.querySelector("#favorite-results");
const emptyFavorites = document.querySelector("#empty-favorites");
const FAVORITES_KEY = "tvmaze-favorite-shows";

let activeRequest;
let favorites = [];

// Favoriten bleiben im Browser gespeichert und sind nicht an ein Benutzerkonto gebunden.
try {
  const savedFavorites = localStorage.getItem(FAVORITES_KEY);
  if (savedFavorites) {
    const parsedFavorites = JSON.parse(savedFavorites);
    if (!Array.isArray(parsedFavorites)) {
      throw new Error("Die gespeicherten Favoriten haben ein ungültiges Format.");
    }
    favorites = parsedFavorites.filter((show) =>
      Number.isInteger(show.id) && typeof show.name === "string"
    );
  }
} catch (error) {
  statusMessage.textContent = "Deine Favoriten konnten nicht aus dem Browserspeicher geladen werden.";
}

updateFavoritesView();

searchTab.addEventListener("click", () => setActiveTab("search"));
favoritesTab.addEventListener("click", () => setActiveTab("favorites"));

// Die Tabs lassen sich auch mit den Pfeiltasten der Tastatur bedienen.
document.querySelector(".tabs").addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();

  const tabs = [searchTab, favoritesTab];
  const currentIndex = tabs.indexOf(document.activeElement);
  const nextIndex = event.key === "Home" ? 0
    : event.key === "End" ? tabs.length - 1
      : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  tabs[nextIndex].focus();
  tabs[nextIndex].click();
});

function setActiveTab(tabName) {
  const isFavorites = tabName === "favorites";
  searchTab.setAttribute("aria-selected", String(!isFavorites));
  searchTab.tabIndex = isFavorites ? -1 : 0;
  favoritesTab.setAttribute("aria-selected", String(isFavorites));
  favoritesTab.tabIndex = isFavorites ? 0 : -1;
  searchPanel.hidden = isFavorites;
  favoritesPanel.hidden = !isFavorites;
  if (isFavorites) renderFavorites();
}

function updateFavoritesView() {
  favoritesCount.textContent = String(favorites.length);
  renderFavorites();
}

function renderFavorites() {
  emptyFavorites.hidden = favorites.length > 0;
  favoriteResults.replaceChildren(...favorites.map((show) => createShowCard(show, true)));
}

function saveFavorites(nextFavorites) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorites));
    favorites = nextFavorites;
    updateFavoritesView();
    renderShowsFromCurrentSearch();
    statusMessage.textContent = "";
    return true;
  } catch (error) {
    statusMessage.textContent = "Deine Favoriten konnten nicht gespeichert werden. Prüfe bitte die Browserspeicher-Einstellungen.";
    return false;
  }
}

// Macht beim Anzeigen neuer Ergebnisse vorherige Netzwerkanfragen ungültig.
function startRequest() {
  activeRequest?.abort();
  activeRequest = new AbortController();
  return activeRequest;
}

async function fetchFromTvmaze(path, signal) {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`TVmaze hat mit Status ${response.status} geantwortet.`);
  }
  return response.json();
}

function setLoading(isLoading, message = "") {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? "Lädt …" : "Suchen";
  statusMessage.textContent = message;
}

// Ein Formular-Ereignis funktioniert sowohl mit Klick als auch mit Enter.
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    searchInput.focus();
    return;
  }

  const request = startRequest();
  currentSearchShows = [];
  showResults.replaceChildren();
  resultsSection.hidden = true;
  episodesSection.hidden = true;
  setLoading(true, "Serien werden gesucht …");

  try {
    const matches = await fetchFromTvmaze(`/search/shows?q=${encodeURIComponent(query)}`, request.signal);
    if (request !== activeRequest) return;

    if (matches.length === 0) {
      currentSearchShows = [];
      setLoading(false, `Für „${query}“ wurde keine Serie gefunden. Bitte versuche einen anderen Namen.`);
      return;
    }

    currentSearchShows = matches.map(({ show }) => show);
    setLoading(false, `${matches.length} ${matches.length === 1 ? "Serie gefunden" : "Serien gefunden"} – bitte wähle eine aus.`);
    renderShows(matches);
  } catch (error) {
    if (error.name === "AbortError") return;
    if (request === activeRequest) {
      setLoading(false, "Die Suche ist fehlgeschlagen. Bitte prüfe deine Internetverbindung und versuche es erneut.");
    }
  }
});

function renderShows(matches) {
  showResults.replaceChildren(...matches.map(({ show }) => createShowCard(show)));
  resultsSection.hidden = false;
}

function createShowCard(show, canRemove = false) {
  const card = document.createElement("article");
  card.className = "show-card";

  const selectButton = document.createElement("button");
  selectButton.type = "button";
  selectButton.className = "show-select";
  selectButton.setAttribute("aria-label", `Episoden von ${show.name} anzeigen`);
  selectButton.addEventListener("click", () => {
    setActiveTab("search");
    loadEpisodes(show);
  });

  const poster = document.createElement("img");
  poster.className = "show-poster";
  if (show.image?.medium) {
    poster.alt = `Poster von ${show.name}`;
    poster.src = show.image.medium;
    poster.addEventListener("error", () => {
      poster.hidden = true;
    }, { once: true });
  } else {
    poster.hidden = true;
    poster.alt = "";
  }

  const info = document.createElement("span");
  info.className = "show-info";

  const title = document.createElement("strong");
  title.textContent = show.name || "Unbekannte Serie";

  const year = document.createElement("span");
  year.textContent = show.premiered
    ? `Erscheinungsjahr: ${show.premiered.slice(0, 4)}`
    : "Erscheinungsjahr unbekannt";

  info.append(title, year);
  selectButton.append(poster, info);

  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "favorite-toggle";
  favoriteButton.textContent = canRemove ? "Entfernen" : isFavorite(show.id) ? "♥ Gespeichert" : "♡ Favorit";
  favoriteButton.setAttribute(
    "aria-label",
    canRemove ? `${show.name} aus Favoriten entfernen`
      : isFavorite(show.id) ? `${show.name} aus Favoriten entfernen`
        : `${show.name} zu Favoriten hinzufügen`
  );
  favoriteButton.addEventListener("click", () => toggleFavorite(show));

  card.append(selectButton, favoriteButton);
  return card;
}

function isFavorite(showId) {
  return favorites.some((favorite) => favorite.id === showId);
}

function toggleFavorite(show) {
  const nextFavorites = isFavorite(show.id)
    ? favorites.filter((favorite) => favorite.id !== show.id)
    : [...favorites, {
      id: show.id,
      name: show.name,
      premiered: show.premiered || null,
      image: show.image ? { medium: show.image.medium || null } : null,
    }];
  saveFavorites(nextFavorites);
}

function renderShowsFromCurrentSearch() {
  if (currentSearchShows.length) renderShows(currentSearchShows.map((show) => ({ show })));
}

let currentSearchShows = [];

async function loadEpisodes(show) {
  const request = startRequest();
  episodesSection.hidden = true;
  episodeSeasons.replaceChildren();
  setLoading(true, `Episoden von „${show.name}“ werden geladen …`);

  try {
    const episodes = await fetchFromTvmaze(`/shows/${encodeURIComponent(show.id)}/episodes`, request.signal);
    if (request !== activeRequest) return;

    setLoading(false);
    episodesHeading.textContent = show.name;
    if (episodes.length === 0) {
      statusMessage.textContent = `Für „${show.name}“ sind bei TVmaze keine Episoden verfügbar.`;
      return;
    }

    statusMessage.textContent = "";
    renderEpisodes(episodes);
    episodesSection.hidden = false;
  } catch (error) {
    if (error.name === "AbortError") return;
    if (request === activeRequest) {
      setLoading(false, `Die Episoden für „${show.name}“ konnten nicht geladen werden. Bitte versuche es erneut.`);
    }
  }
}

function renderEpisodes(episodes) {
  // TVmaze liefert Staffel- und Episodennummern; damit sortieren wir sicher in Sende-Reihenfolge.
  const sortedEpisodes = [...episodes].sort((a, b) =>
    (a.season ?? 0) - (b.season ?? 0) ||
    (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER)
  );
  const seasons = new Map();

  for (const episode of sortedEpisodes) {
    const season = episode.season ?? 0;
    if (!seasons.has(season)) seasons.set(season, []);
    seasons.get(season).push(episode);
  }

  const seasonCards = [...seasons].map(([season, seasonEpisodes]) => {
    const section = document.createElement("section");
    section.className = "season-card";

    const heading = document.createElement("h3");
    heading.textContent = season > 0 ? `Staffel ${season}` : "Sonderfolgen";

    const list = document.createElement("ol");
    list.className = "episode-list";

    for (const episode of seasonEpisodes) {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "episode-number";
      number.textContent = episode.number == null
        ? "Ohne Nr."
        : `E${String(episode.number).padStart(2, "0")}`;

      const title = document.createElement("span");
      title.className = "episode-title";
      title.textContent = episode.name || "Titel unbekannt";
      item.append(number, title);
      list.append(item);
    }

    section.append(heading, list);
    return section;
  });

  episodeSeasons.replaceChildren(...seasonCards);
}
