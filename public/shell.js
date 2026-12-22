document.body.insertAdjacentHTML('afterbegin',`<header><nav>
<a class="logo" href="#home"><svg width="38" height="36" viewBox="0 0 40 36" fill="#d6532b"><path d="M19 9Q13 3 3 4v24q10-1 16 4M21 9Q28 3 37 4v24q-9-1-16 4"/><path fill="white" d="M27 5v13l3-3 3 2V4"/></svg>ReadRates</a>
<div id="links"><a href="#home">Discover</a><a href="#books">Books</a><a href="#reviews">Reviews</a><a href="#readers">Readers</a><a href="library.html">My Library</a><a href="settings.html">Settings</a></div>
<label class="search"><svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="query" type="search" placeholder="Start typing a book title…" maxlength="150" aria-label="Search books, authors"></label>
<button id="theme"></button><div id="account"></div>
</nav></header>
<main></main>
<dialog><button class="close" aria-label="Close" onclick="this.parentElement.close()">×</button><section></section></dialog>
`)