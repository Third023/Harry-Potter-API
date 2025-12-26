# Harry Potter Characters (HTML/CSS/JS)

Small frontend that consumes the HP API at https://hp-api.onrender.com/ and displays characters.

Files:

- `index.html` — main page
- `styles.css` — styling
- `script.js` — fetch and UI logic

How to run

- Option 1 (recommended): run a simple local server (PowerShell):

```powershell
# from the project folder
python -m http.server 8000; Start-Process "http://localhost:8000"
```

- Option 2: open `index.html` directly in a browser. (If fetch fails due to file:// restrictions, use the server above.)

Notes

- The UI supports search by name, filter by house, and filter by role (student/staff).
- No build tools required — pure HTML/CSS/JS.
