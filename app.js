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

let activeRequest;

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
  showResults.replaceChildren();
  resultsSection.hidden = true;
  episodesSection.hidden = true;
  setLoading(true, "Serien werden gesucht …");

  try {
    const matches = await fetchFromTvmaze(`/search/shows?q=${encodeURIComponent(query)}`, request.signal);
    if (request !== activeRequest) return;

    if (matches.length === 0) {
      setLoading(false, `Für „${query}“ wurde keine Serie gefunden. Bitte versuche einen anderen Namen.`);
      return;
    }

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
  const cards = matches.map(({ show }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "show-card";
    button.addEventListener("click", () => loadEpisodes(show));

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
    button.append(poster, info);
    return button;
  });

  showResults.replaceChildren(...cards);
  resultsSection.hidden = false;
}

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
