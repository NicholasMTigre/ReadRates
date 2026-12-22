# ReadRates deployment tests

Target https://nicholasmtigre.github.io/ReadRates/  
Executed 2026-12-22T17:49:46.428Z  
Microsoft Edge, fresh context, 390 × 844 CSS pixels. Cases run in order.

56 of 56 browser and static resource checks passed. The 12 server requests are reported separately below.

GitHub Pages serves static files. The browser demo runs the account and review actions in browser storage. Python POST routes are **not deployed** here. See [local server tests](LOCAL-TESTING.md) for separate valid and invalid route checks.

| ID | Item under test | Steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| WEB-01 | GET /ReadRates/ | Open published URL | 200 | 200 | Pass |
| WEB-02 | Discover | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-03 | GET public/ | Request resource directly | 200 | 200 | Pass |
| WEB-04 | GET public/index.html | Request resource directly | 200 | 200 | Pass |
| WEB-05 | GET public/style.css | Request resource directly | 200 | 200 | Pass |
| WEB-06 | GET public/app.js | Request resource directly | 200 | 200 | Pass |
| WEB-07 | GET public/demo.js | Request resource directly | 200 | 200 | Pass |
| WEB-08 | GET public/catalog.json | Request resource directly | 200 | 200 | Pass |
| WEB-09 | GET public/missing.html | Request resource directly | 404 | 404 | Pass |
| WEB-10 | GET public/missing.jpg | Request resource directly | 404 | 404 | Pass |
| WEB-11 | Images | Fetch hero and each catalog cover | 15 | 15 | Pass |
| WEB-12 | Carousel | Advance then go back | true | true | Pass |
| WEB-13 | Search | Search for Dune and count rendered cards | 1 | 1 | Pass |
| WEB-14 | Search | Search for Frank Herbert and count rendered cards | 1 | 1 | Pass |
| WEB-15 | Search | Search for no_such_title and count rendered cards | 0 | 0 | Pass |
| WEB-16 | Search | Search for empty text and count rendered cards | 6 | 6 | Pass |
| WEB-17 | Search results | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-18 | Book details | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-19 | Signup | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-20 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-21 | password | Enter short and check browser validity | false | false | Pass |
| WEB-22 | Signup | Submit ReaderA and valid password | @ReaderA | @ReaderA | Pass |
| WEB-23 | Books | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-24 | Add a book | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-25 | title | Enter empty text and check browser validity | false | false | Pass |
| WEB-26 | author | Enter empty text and check browser validity | false | false | Pass |
| WEB-27 | Title | Submit spaces with valid author | Check your title | Check your title | Pass |
| WEB-28 | Author | Submit spaces with valid title | Check your author | Check your author | Pass |
| WEB-29 | Profile | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-30 | Recent reads | Add The Test Book by Jane Writer with blank rating and review | The Test Book | The Test Book | Pass |
| WEB-31 | Edit review | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-32 | Rating | Select five stars twice to clear | 0 | 0 | Pass |
| WEB-33 | Rating range | Count selectable star options, excluding invalid scores | 5 | 5 | Pass |
| WEB-34 | Review boundary | Paste 3001 characters | 3000 | 3000 | Pass |
| WEB-35 | Saved profile | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-36 | Review and escaping | Reload after saving markup as text | Great read! &lt;b>text&lt;/b> | Great read! &lt;b>text&lt;/b> | Pass |
| WEB-37 | Rating persistence | Reload and count stars | ★★★★ | ★★★★ | Pass |
| WEB-38 | Reviews | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-39 | Reader link | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-40 | Sign out | End current session | Sign in | Sign in | Pass |
| WEB-41 | Duplicate signup | Submit same name with different case | That username is taken. | That username is taken. | Pass |
| WEB-42 | Signup | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-43 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-44 | password | Enter short and check browser validity | false | false | Pass |
| WEB-45 | Signup | Submit ReaderB and valid password | @ReaderB | @ReaderB | Pass |
| WEB-46 | Ownership | Open ReaderA’s book as ReaderB and inspect review input | empty | empty | Pass |
| WEB-47 | Mean rating | Search after ratings of four and two | 3.0 | 3.0 | Pass |
| WEB-48 | Remove entry | Confirm removal and count ReaderB books | 0 | 0 | Pass |
| WEB-49 | Sign out | End current session | Sign in | Sign in | Pass |
| WEB-50 | Sign in | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-51 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-52 | password | Enter short and check browser validity | false | false | Pass |
| WEB-53 | Login | Submit a wrong password | Incorrect username or password. | Incorrect username or password. | Pass |
| WEB-54 | Sign in | Submit ReaderA and valid password | @ReaderA | @ReaderA | Pass |
| WEB-55 | Account isolation | Reopen original reader’s profile after removal | Great read! &lt;b>text&lt;/b> | Great read! &lt;b>text&lt;/b> | Pass |
| WEB-56 | Sign out | End current session | Sign in | Sign in | Pass |

## Live server route checks

These requests target the published project root in order, sharing cookies. Expected results describe the Python contract. Login, save and remove depend on successful signup. A blocked result indicates the public host did not serve the expected route.

| ID | Item under test | Steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| API-1 | POST /ReadRates/state | {} | HTTP 200 | HTTP 405 | Blocked |
| API-2 | POST /ReadRates/state | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-3 | POST /ReadRates/signup | Send unique QA username and same random password | HTTP 200 | HTTP 405 | Blocked |
| API-4 | POST /ReadRates/signup | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-5 | POST /ReadRates/login | Send unique QA username and same random password | HTTP 200 | HTTP 405 | Blocked |
| API-6 | POST /ReadRates/login | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-7 | POST /ReadRates/save | {"book":1,"rating":4,"review":"Test"} | HTTP 200 | HTTP 405 | Blocked |
| API-8 | POST /ReadRates/save | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-9 | POST /ReadRates/remove | {"book":1} | HTTP 200 | HTTP 405 | Blocked |
| API-10 | POST /ReadRates/remove | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-11 | POST /ReadRates/logout | {} | HTTP 200 | HTTP 405 | Blocked |
| API-12 | POST /ReadRates/logout | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
