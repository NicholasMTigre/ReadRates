# ReadRates test results

Target http://127.0.0.1:8128  
Run 2026-12-22T18:05:40.524Z  
Local verification only. Deployment still requires a separate run.

101 of 101 checks passed.

| ID | Item under test | Steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| RR-01 | GET / | Request path directly | 200 | 200 | Pass |
| RR-02 | GET /app.js | Request path directly | 200 | 200 | Pass |
| RR-03 | GET /style.css | Request path directly | 200 | 200 | Pass |
| RR-04 | GET /cat.png | Request path directly | 200 | 200 | Pass |
| RR-05 | GET /3.jpg | Request path directly | 200 | 200 | Pass |
| RR-06 | GET /missing.jpg | Request path directly | 404 | 404 | Pass |
| RR-07 | GET /unknown | Request path directly | 404 | 404 | Pass |
| RR-08 | GET /server.py | Request path directly | 404 | 404 | Pass |
| RR-09 | POST /state | Load catalog without a session | HTTP 200 | HTTP 200 | Pass |
| RR-10 | POST /state | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-11 | POST /signup | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-12 | POST /login | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-13 | POST /logout | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-14 | POST /save | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-15 | POST /remove | Send a JSON array instead of an object | HTTP 400 | HTTP 400 | Pass |
| RR-16 | POST /save | Save a rating while signed out | HTTP 400 | HTTP 400 | Pass |
| RR-17 | POST /remove | Remove a book while signed out | HTTP 400 | HTTP 400 | Pass |
| RR-18 | Discover | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-19 | Featured carousel | Advance and return | true | true | Pass |
| RR-20 | Search | Enter Frank Herbert and check matches (up to two for empty input, one otherwise) | 1 | 1 | Pass |
| RR-21 | Search | Enter Dune and check matches (up to two for empty input, one otherwise) | 1 | 1 | Pass |
| RR-22 | Search | Enter qa1797962729097 and check matches (up to two for empty input, one otherwise) | 0 | 0 | Pass |
| RR-23 | Search | Enter empty text and check matches (up to two for empty input, one otherwise) | 2 | 2 | Pass |
| RR-24 | Search results | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-25 | Book details | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-26 | POST /signup | Use invalid username a! | HTTP 400 | HTTP 400 | Pass |
| RR-27 | POST /signup | Use a five-character password | HTTP 400 | HTTP 400 | Pass |
| RR-28 | signup | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-29 | signup inputs | Check invalid username and short password | 2 | 2 | Pass |
| RR-30 | POST /signup | Submit valid username and password | 200 | 200 | Pass |
| RR-31 | POST /signup | Register same name twice | HTTP 409 | HTTP 409 | Pass |
| RR-32 | POST /logout | End authenticated session | HTTP 200 | HTTP 200 | Pass |
| RR-33 | Logout | Inspect returned current user | null | null | Pass |
| RR-34 | POST /login | Use invalid username a! | HTTP 400 | HTTP 400 | Pass |
| RR-35 | POST /login | Use a five-character password | HTTP 400 | HTTP 400 | Pass |
| RR-36 | login | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-37 | login inputs | Check invalid username and short password | 2 | 2 | Pass |
| RR-38 | Login | Submit incorrect password | 400 | 400 | Pass |
| RR-39 | POST /login | Submit valid username and password | 200 | 200 | Pass |
| RR-40 | Books | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-41 | Add book | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-42 | Manual entry | Only title is required | 1 | 1 | Pass |
| RR-43 | POST /save | Send title = spaces | HTTP 400 | HTTP 400 | Pass |
| RR-44 | POST /save | Send author = spaces | HTTP 400 | HTTP 400 | Pass |
| RR-45 | POST /save | Send title = 151 characters | HTTP 400 | HTTP 400 | Pass |
| RR-46 | POST /save | Send author = 121 characters | HTTP 400 | HTTP 400 | Pass |
| RR-47 | POST /save | Send rating = 6 | HTTP 400 | HTTP 400 | Pass |
| RR-48 | POST /save | Send rating = 2.5 | HTTP 400 | HTTP 400 | Pass |
| RR-49 | POST /save | Send review = 3001 characters | HTTP 400 | HTTP 400 | Pass |
| RR-50 | POST /save | Send book = 999999999 | HTTP 400 | HTTP 400 | Pass |
| RR-51 | POST /save | Submit title and author with no stars or review | 200 | 200 | Pass |
| RR-52 | Profile | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-53 | Duplicate prevention | Compare profile book ID with existing Dune | edit(4) | edit(4) | Pass |
| RR-54 | Edit entry | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-55 | Edit review | Save four stars and review text | 200 | 200 | Pass |
| RR-56 | Persistence | Reload profile and read review | Great world-building. | Great world-building. | Pass |
| RR-57 | Rating | Inspect profile stars after reload | ★★★★ | ★★★★ | Pass |
| RR-58 | Reviews | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-59 | Public profile | Open at 390 × 844 and measure content width | 390 px | 390 px | Pass |
| RR-60 | POST /signup | Create second reader | HTTP 200 | HTTP 200 | Pass |
| RR-61 | POST /bio | Reject 281 characters | HTTP 400 | HTTP 400 | Pass |
| RR-62 | POST /bio | Save public bio | HTTP 200 | HTTP 200 | Pass |
| RR-63 | POST /follow | Reject self follow | HTTP 400 | HTTP 400 | Pass |
| RR-64 | POST /unfollow | Reject invalid target | HTTP 400 | HTTP 400 | Pass |
| RR-65 | POST /follow | Follow first reader | HTTP 200 | HTTP 200 | Pass |
| RR-66 | POST /state | Refresh first reader | HTTP 200 | HTTP 200 | Pass |
| RR-67 | Followers | Inspect incoming relationship | true | true | Pass |
| RR-68 | POST /unfollow | Unfollow first reader | HTTP 200 | HTTP 200 | Pass |
| RR-69 | Unfollow | Check relationship removed | false | false | Pass |
| RR-70 | Public profile | Read first reader bio from second session | Likes classics | Likes classics | Pass |
| RR-71 | POST /remove | Try removing first reader’s entry as second reader | HTTP 400 | HTTP 400 | Pass |
| RR-72 | POST /save | Rate same book as second reader | HTTP 200 | HTTP 200 | Pass |
| RR-73 | Separate profiles | Count independent test ratings | 2 | 2 | Pass |
| RR-74 | Average rating | Search Dune and compare with arithmetic mean | 3.0 | 3.0 | Pass |
| RR-75 | POST /remove | Remove second rating | HTTP 200 | HTTP 200 | Pass |
| RR-76 | POST /logout | Sign out second reader | HTTP 200 | HTTP 200 | Pass |
| RR-77 | POST /remove | Use nonnumeric book ID | HTTP 400 | HTTP 400 | Pass |
| RR-78 | POST /remove | Remove own reading entry | HTTP 200 | HTTP 200 | Pass |
| RR-79 | Removal | Look for deleted entry | false | false | Pass |
| RR-80 | POST /remove | Repeat removal of missing entry | HTTP 400 | HTTP 400 | Pass |
| RR-81 | POST /logout | Sign out first reader | HTTP 200 | HTTP 200 | Pass |
| RR-82 | POST /login | Sign in for catalog test | HTTP 200 | HTTP 200 | Pass |
| RR-83 | Typo prediction | Type atomic habts | Atomic Habits | Atomic Habits | Pass |
| RR-84 | Partial title | Type harry pot | true | true | Pass |
| RR-85 | Catalog save | Save predicted book with no manual author | 200 | 200 | Pass |
| RR-86 | Cover persistence | Inspect saved cover URL | true | true | Pass |
| RR-87 | My Library | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| RR-88 | Library filter | Show unrated entries | true | true | Pass |
| RR-89 | Library sort | Sort by title without losing entries | 1 | 1 | Pass |
| RR-90 | Settings | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| RR-91 | Appearance | Choose dark | dark | dark | Pass |
| RR-92 | Appearance | Choose light | light | light | Pass |
| RR-93 | Change username | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| RR-94 | New username | Enter invalid punctuation | false | false | Pass |
| RR-95 | Current password | Use incorrect password | Incorrect current password. | Incorrect current password. | Pass |
| RR-96 | Rename | Submit valid name and password | @qa1797962729097New | @qa1797962729097New | Pass |
| RR-97 | Change password | Open at 390 × 844 and measure width | 390 | 390 | Pass |
| RR-98 | Password length | Use three characters | false | false | Pass |
| RR-99 | Confirmation | Submit mismatching passwords | Passwords do not match. | Passwords do not match. | Pass |
| RR-100 | Account continuity | Sign in with changed credentials and check saved books | 1 | 1 | Pass |
| RR-101 | POST /login | Reject previous credentials | HTTP 400 | HTTP 400 | Pass |
