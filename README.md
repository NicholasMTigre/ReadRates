# ReadRates

GitHub repository — https://github.com/NicholasMTigre/ReadRates  
Deployed application — https://nicholasmtigre.github.io/ReadRates/

Group member — NicholasMTigre ([individual report](reports/NicholasMTigre.md))

ReadRates is a reading diary with profiles, book search, custom books, star ratings, recent reads and editable public reviews.

## Run locally

1. Install Python 3.10 or newer and clone this repository.
2. Open a terminal in ReadRates and run `python server.py` (Windows also supports `py server.py` or double-clicking Start ReadRates.cmd).
3. Visit http://127.0.0.1:8000 and select Sign up. Choose a username of 3–24 letters, numbers or underscores and a password of at least eight characters.
4. Open Books to choose a title or add your own. Save a rating or review to display it on your profile.
5. Press Ctrl+C to stop. The database persists in readrates.sqlite. No Python dependencies are required.

## Hosting

GitHub Pages serves the browser demo in public/. Use demo credentials only. Profiles and reviews persist in local storage in that browser. Signing in applies to the current tab. Clearing site data removes demo accounts. The demo is for evaluation and provides no server-side authentication.

The Python edition shares data across clients of the same server. For a hosted instance, configure HOST_BIND=0.0.0.0, PORT, READRATES_DB on persistent storage and SECURE_COOKIE=1 behind HTTPS. The built-in HTTP server is for development. Use a production server for public accounts.

## Verification

Install Node.js and run `npm install --no-save playwright`. Tests default to Microsoft Edge. For Chromium run `npx playwright install chromium` and set BROWSER_CHANNEL=chromium.

- `node verify.cjs` starts a separate Python instance on port 8128 and writes [local results](LOCAL-TESTING.md). Set PYTHON to the Python executable if needed.
- `node pages-test.cjs` verifies the live browser demo in a fresh browser context and writes [deployment results](TESTING.md).
- `node verify.cjs https://your-python-host.example` targets a dedicated Python test deployment and writes TESTING.md. This creates two test accounts. Run only on a test instance you control.

## Reader profiles

Select Readers to browse profiles. Select your username and Edit bio to write or clear a public bio of up to 280 characters. Open another profile to follow or unfollow. The followers and following counts open linked reader lists. The sun or moon button saves your appearance preference in this browser.

On GitHub Pages, create two demo accounts in the same browser to try following. The Python edition supports separate browsers connecting to the same database.

## Predictive search

Type a partial title in the search bar. The browser ranks titles using nearest-neighbor matching over character TF-IDF vectors, including a snapshot of 248 popular titles from [Open Library](https://openlibrary.org/trending/yearly). After three characters and a pause, the browser sends the normalized search term to Open Library for broader matches. Cover images load from covers.openlibrary.org. Selected titles, authors and cover IDs are saved with the reading entry. Missing covers use a title card. Manual entry only requires a title.

## Settings and library

Open [Settings](https://nicholasmtigre.github.io/ReadRates/public/settings.html) to update your username, password, bio and appearance. The current password is required for credential changes. On the Python server, changing your password ends other sessions.

[My Library](https://nicholasmtigre.github.io/ReadRates/public/library.html) includes all your logged books. Filter by rating or review status and sort by date, title or rating. Books offers genre browsing and paged catalog results. Use the search selector for authors, genres, ISBN and general queries. Search availability depends on Open Library. Records without covers use a title card.
