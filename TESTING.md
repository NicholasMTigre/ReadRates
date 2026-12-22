# ReadRates deployment tests

Target https://nicholasmtigre.github.io/ReadRates/  
Executed 2026-12-22T18:07:51.883Z  
Microsoft Edge, fresh context, 390 × 844 CSS pixels. Cases run in order.

92 of 92 browser and static resource checks passed. The 22 server requests are reported separately below.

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
| WEB-13 | Search | Search for Dune and check for a match or home cards | 1 | 1 | Pass |
| WEB-14 | Search | Search for Frank Herbert and check for a match or home cards | 1 | 1 | Pass |
| WEB-15 | Search | Search for no_such_title and check for a match or home cards | 0 | 0 | Pass |
| WEB-16 | Search | Search for empty text and check for a match or home cards | 6 | 6 | Pass |
| WEB-17 | Search results | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-18 | Book details | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-19 | Signup | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-20 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-21 | password | Enter short and check browser validity | false | false | Pass |
| WEB-22 | Signup | Submit ReaderA and valid password | @ReaderA | @ReaderA | Pass |
| WEB-23 | Theme | Toggle theme and reload | dark | dark | Pass |
| WEB-24 | Theme | Switch back | light | light | Pass |
| WEB-25 | Edit bio | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-26 | Bio limit | Paste 281 characters | 280 | 280 | Pass |
| WEB-27 | Books | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-28 | Add a book | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-29 | title | Enter empty text and check browser validity | false | false | Pass |
| WEB-30 | Optional author | Leave author empty | true | true | Pass |
| WEB-31 | Title | Submit spaces with valid author | Check your title | Check your title | Pass |
| WEB-32 | Author | Submit spaces with valid title | Check your author | Check your author | Pass |
| WEB-33 | Profile | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-34 | Recent reads | Add The Test Book by Jane Writer with blank rating and review | The Test Book | The Test Book | Pass |
| WEB-35 | Edit review | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-36 | Rating | Select five stars twice to clear | 0 | 0 | Pass |
| WEB-37 | Rating range | Count selectable star options, excluding invalid scores | 5 | 5 | Pass |
| WEB-38 | Review boundary | Paste 3001 characters | 3000 | 3000 | Pass |
| WEB-39 | Saved profile | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-40 | Review and escaping | Reload after saving markup as text | Great read! &lt;b>text&lt;/b> | Great read! &lt;b>text&lt;/b> | Pass |
| WEB-41 | Rating persistence | Reload and count stars | ★★★★ | ★★★★ | Pass |
| WEB-42 | Reviews | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-43 | Reader link | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-44 | Sign out | End current session | Sign in | Sign in | Pass |
| WEB-45 | Duplicate signup | Submit same name with different case | That username is taken. | That username is taken. | Pass |
| WEB-46 | Signup | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-47 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-48 | password | Enter short and check browser validity | false | false | Pass |
| WEB-49 | Signup | Submit ReaderB and valid password | @ReaderB | @ReaderB | Pass |
| WEB-50 | Readers | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-51 | Other profile | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-52 | Public bio | View ReaderA bio from ReaderB | Mysteries &lt;b>and&lt;/b> history | Mysteries &lt;b>and&lt;/b> history | Pass |
| WEB-53 | Following | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-54 | Following | Check ReaderB follows ReaderA | #user/ReaderA | #user/ReaderA | Pass |
| WEB-55 | Followers | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-56 | Followers | Inspect ReaderA followers | #user/ReaderB | #user/ReaderB | Pass |
| WEB-57 | Unfollow | Check follower count after removal | 0 | 0 | Pass |
| WEB-58 | Ownership | Open ReaderA’s book as ReaderB and inspect review input | empty | empty | Pass |
| WEB-59 | Mean rating | Search after ratings of four and two | 3.0 | 3.0 | Pass |
| WEB-60 | Remove entry | Confirm removal and count ReaderB books | 0 | 0 | Pass |
| WEB-61 | Sign out | End current session | Sign in | Sign in | Pass |
| WEB-62 | Sign in | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-63 | username | Enter a! and check browser validity | false | false | Pass |
| WEB-64 | password | Enter short and check browser validity | false | false | Pass |
| WEB-65 | Login | Submit a wrong password | Incorrect username or password. | Incorrect username or password. | Pass |
| WEB-66 | Sign in | Submit ReaderA and valid password | @ReaderA | @ReaderA | Pass |
| WEB-67 | Account isolation | Reopen original reader’s profile after removal | Great read! &lt;b>text&lt;/b> | Great read! &lt;b>text&lt;/b> | Pass |
| WEB-68 | Typo prediction | Type atomic habts | Atomic Habits | Atomic Habits | Pass |
| WEB-69 | Live suggestions | Request partial title harry pot | 200 | 200 | Pass |
| WEB-70 | Predictions | Open at 390 × 844 and measure page and dialog overflow | 390 px | 390 px | Pass |
| WEB-71 | Title completion | Read first predicted title | true | true | Pass |
| WEB-72 | Cover | Inspect loaded book cover | true | true | Pass |
| WEB-73 | Author | Reload saved book and check automatic author | true | true | Pass |
| WEB-74 | Saved cover | Check profile image source | true | true | Pass |
| WEB-75 | Browse catalog | Expand the first shelf | true | true | Pass |
| WEB-76 | Catalog pagination | Load another page of Harry Potter matches | true | true | Pass |
| WEB-77 | ISBN | Enter 9780441172719 | isbn | isbn | Pass |
| WEB-78 | My Library | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| WEB-79 | Library filter | Show unrated entries | true | true | Pass |
| WEB-80 | Library sort | Sort by title without losing entries | 2 | 2 | Pass |
| WEB-81 | Settings | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| WEB-82 | Appearance | Choose dark | dark | dark | Pass |
| WEB-83 | Appearance | Choose light | light | light | Pass |
| WEB-84 | Change username | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| WEB-85 | New username | Enter invalid punctuation | false | false | Pass |
| WEB-86 | Current password | Use incorrect password | Incorrect current password. | Incorrect current password. | Pass |
| WEB-87 | Rename | Submit valid name and password | @ReaderANew | @ReaderANew | Pass |
| WEB-88 | Change password | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| WEB-89 | Password length | Use three characters | false | false | Pass |
| WEB-90 | Confirmation | Submit mismatching passwords | Passwords do not match. | Passwords do not match. | Pass |
| WEB-91 | Account continuity | Sign in with changed credentials and check saved books | 2 | 2 | Pass |
| WEB-92 | Sign out | End current session | Sign in | Sign in | Pass |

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
| API-11 | POST /ReadRates/bio | {"bio":"Hi"} | HTTP 200 | HTTP 405 | Blocked |
| API-12 | POST /ReadRates/bio | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-13 | POST /ReadRates/follow | {"target":"ReaderB"} | HTTP 200 | HTTP 405 | Blocked |
| API-14 | POST /ReadRates/follow | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-15 | POST /ReadRates/unfollow | {"target":"ReaderB"} | HTTP 200 | HTTP 405 | Blocked |
| API-16 | POST /ReadRates/unfollow | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-17 | POST /ReadRates/username | Send unique QA username and same random password | HTTP 200 | HTTP 405 | Blocked |
| API-18 | POST /ReadRates/username | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-19 | POST /ReadRates/password | Send current and matching new passwords | HTTP 200 | HTTP 405 | Blocked |
| API-20 | POST /ReadRates/password | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
| API-21 | POST /ReadRates/logout | {} | HTTP 200 | HTTP 405 | Blocked |
| API-22 | POST /ReadRates/logout | Send invalid JSON array [] | HTTP 400 | HTTP 405 | Blocked |
