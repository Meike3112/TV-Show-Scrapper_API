# TV Show Scrapper API

A small, browser-based TV series lookup app with a German-language interface. Search for a show, browse its episodes grouped by season, and keep a list of favorite shows.

## Data collection

Show search results and episode information come from the [TVmaze API](https://www.tvmaze.com/api). The browser sends the search text to TVmaze's show-search endpoint and requests episodes for the selected show's ID. Poster images are loaded from image URLs included in TVmaze's responses.

There is no application backend, account system, or analytics code in this project. Search terms and API requests are sent directly from the browser to TVmaze, so using the app requires an internet connection.

## Data persistence

Favorites are saved in the browser's `localStorage` under the key `tvmaze-favorite-shows`. Each saved entry contains the show's ID and name, premiere date (if available), and medium poster image URL (if available). This keeps favorites available in the same browser profile without requiring an account or server.

Favorites are not synchronized between browsers or devices. Clearing the browser's site data removes them.

## User interaction

1. Enter a TV series name in the search field and choose **Suchen** (or press Enter).
2. Select a matching show to load its episodes, grouped and sorted by season.
3. Choose **♡ Favorit** to save a show. Open the **Favoriten** tab to see saved shows or remove one.
4. Use the **Serien suchen** tab to return to search. The tabs also support left/right arrow, Home, and End keyboard navigation.

The interface and messages are in German.

## Setup

This is a static web app; it has no package manifest, third-party JavaScript dependencies, build step, or required configuration. No API key is needed.

To run it locally, serve the project directory over HTTP. For example, with Python 3:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Stop the server with Ctrl+C when finished. An internet connection is needed to retrieve show and episode data and poster images.

## TVmaze attribution and API terms

The [TVmaze API documentation](https://www.tvmaze.com/api#licensing) states that its API data is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). It requires crediting TVmaze and complying with the ShareAlike provision. The app provides a link to TVmaze in its footer. The API documentation also permits directly linking to its [image CDN](https://www.tvmaze.com/api#images); this project does not host or redistribute those images. Verify image rights separately before copying or redistributing image files.

The public API documents a rate limit of at least 20 calls per 10 seconds per IP address, with possible stricter limits in some circumstances. It recommends backing off and retrying after HTTP 429 responses. This app does not automatically retry rate-limited requests.

The TVmaze API data license does not set a license for this app's source code. This repository has no `LICENSE` file, so the code's reuse permissions remain unspecified. Choose and add a code license only if you intend to grant those permissions. Check TVmaze's current terms before deployment, as they may change.

## Learning

The project demonstrates browser DOM updates, asynchronous API requests, accessible form and tab interactions, and browser storage. A challenge addressed in the implementation is preventing an earlier, slower request from replacing newer results. It aborts the previous request and ignores responses that are no longer active.

## Limitations and assistance

- The app depends on TVmaze and does not work offline.
- Favorites are limited to the current browser profile; there are no accounts or cloud sync.
- It focuses on show search, episode lists, and favorites; it does not provide episode descriptions, streaming, or other show-management features.
- Requests that fail, including rate-limited requests, show a generic error; the app has no retry or backoff behavior.
- No automated tests or build process are included.
- The project files do not document whether tutorials or external code were used for the original implementation. This README was drafted with AI assistance; add any other AI tools, tutorials, or external code sources used during implementation here.
