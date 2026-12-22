# ReadRates contributor guide

- Keep the Python server and SQLite database outside public/. Never commit databases, credentials or test screenshots.
- Run python server.py from the project root. Use a fresh READRATES_DB path for manual testing.
- Keep the JSON catalog, Python seed titles and browser demo behavior aligned.
- Preserve escaping for reader content and enforce ownership using the server session.
- Run node verify.cjs after changing routes or forms. Run node pages-test.cjs after publishing to Pages. Report local and deployed evidence separately.
- Check navigation, dialogs and long titles at phone widths before merging.
