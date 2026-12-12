# TV Show Scrapper API

A small, browser-based TV series lookup app with a German-language interface. Search for a show, browse its episodes grouped by season, and keep a list of favorite shows.

## Data collection

I obtain show search results and episode information from the [TVmaze API](https://www.tvmaze.com/api). When I enter a series name, my browser sends the search text directly to TVmaze's `/search/shows` endpoint. When I select a show, I use the show's TVmaze ID to request its episodes from `/shows/{id}/episodes`. I use the image URLs included in TVmaze's responses to display poster images, but I do not store or host the image files myself.

My project has no application backend, account system, or analytics code. I obtain all TVmaze data directly from the browser by making HTTP requests to the API. Because of this, I need an internet connection to search for shows, load episodes, and display posters.

## Data persistence

I store only the shows that I add to my favorites. I save these favorites in the browser's `localStorage` under the key `tvmaze-favorite-shows`. Each saved entry contains the show's TVmaze ID and name, its premiere date if available, and a medium poster image URL if available. I do not store search queries, episode lists, account information, or analytics data.

I store favorites in `localStorage` so that they remain available in the same browser profile after I reload or reopen the app, without requiring an account or application server. Favorites are not synchronized between browsers or devices. Clearing the browser's site data removes all saved favorites. I do not download or store the poster image files; posters continue to be loaded directly from TVmaze.

## User interaction

1. Enter a TV series name in the search field and choose **Suchen** (or press Enter).

   ![Enter a TV series name](docs/screenshots/01-enter-tv-series-name.png)

2. Select a matching show to load its episodes, grouped and sorted by season.

   ![Select a matching show](docs/screenshots/02-select-matching-show.png)

3. Choose **♡ Favorit** to save a show. Open the **Favoriten** tab to see saved shows or remove one.

   ![Save a show as a favorite](docs/screenshots/03-save-as-favorite.png)

4. Use the **Serien suchen** tab to return to search. The tabs also support left/right arrow, Home, and End keyboard navigation.

The interface and messages are in German.

## Setup

This is a static web app with no package manifest, third-party JavaScript dependencies, build step, or required configuration. No API key or environment file is needed.

### Installation

To clone the repository, I need Git. Alternatively, I can download the repository without Git. To use the run instructions below, I need Python 3. After cloning or downloading the project, I open a terminal in its directory:

```sh
git clone https://github.com/Meike3112/TV-Show-Scrapper_API.git
cd TV-Show-Scrapper_API
```

If I already have the project files, I can skip the clone step and only change to the project directory.

### Run

I serve the project directory over HTTP with Python 3:

```sh
python3 -m http.server 8000
```

I then open <http://localhost:8000> in a browser. I stop the server with Ctrl+C. An internet connection is needed to retrieve show and episode data and poster images.

## TVmaze attribution and API terms

The [TVmaze API documentation](https://www.tvmaze.com/api#licensing) states that its API data is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). It requires crediting TVmaze and complying with the ShareAlike provision. The app provides a link to TVmaze in its footer. The API documentation also permits directly linking to its [image CDN](https://www.tvmaze.com/api#images); this project does not host or redistribute those images. Verify image rights separately before copying or redistributing image files.

The public API documents a rate limit of at least 20 calls per 10 seconds per IP address, with possible stricter limits in some circumstances. It recommends backing off and retrying after HTTP 429 responses. This app does not automatically retry rate-limited requests.

The TVmaze API data license does not set a license for this app's source code. This is a university project for the Applied Programming and AI course, and I do not plan to reuse the projects after the course, so I have decided not to add a code license. Because this repository has no `LICENSE` file, reuse permissions for the source code remain unspecified. Check TVmaze's current terms before deployment, as they may change.

## Learning

As in my previous projects, I started this project with no programming experience. I created and adjusted the application in VS Code with AI support by describing what I wanted, reviewing the generated changes, testing the application, and gradually understanding the underlying technical concepts.

I also learned how an API works. In this project, I send a search query or a TVmaze show ID from the browser to the TVmaze API, receive the response as JSON data, and use that data to display matching shows, poster images, and episodes.

Working with external TVmaze data also showed me that API results can be incomplete or unavailable. I learned that the interface should handle missing data and failed API requests with clear feedback, placeholder text, or hidden image elements.

I also learned that multiple searches started in quick succession can produce outdated results. This can happen when a slower, earlier search finishes after a newer one. With AI assistance, I added handling so that only the response from the most recent active search updates the interface.

## Challenges and Solutions

### Handling multiple search requests

A slower, earlier search could finish after a newer search and replace the newest results on the screen. With AI assistance, I added request cancellation so that a new search aborts the previous network request. The application also checks whether a response belongs to the currently active request and ignores responses from older searches.

### Handling missing or invalid data

Some TVmaze responses contain missing or incomplete information, such as poster images, premiere dates, or episode names. With AI assistance, I added checks for optional values, fallback text such as "Erscheinungsjahr unbekannt" or "Titel unbekannt," and behavior that hides poster images that are unavailable or could not be loaded. The application also displays status messages when API requests fail, but it does not automatically retry or use a backoff function.

## Limitations and assistance

- The app depends on TVmaze and does not work offline.
- Favorites are limited to the current browser profile; there are no accounts or cloud sync.
- It focuses on show search, episode lists, and favorites; it does not provide episode descriptions, streaming, or other show-management features.
- Requests that fail, including rate-limited requests, show a generic error; the app has no retry or backoff behavior.
- No automated tests or build process are included.
- AI assistance was used throughout the implementation in VS Code, including generating, reviewing, and adjusting code, documentation, and project explanations.
- No tutorials or externally copied code are known to have been used for the original implementation.
