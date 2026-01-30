# University Survey — Starter App

This is a minimal Node.js + Express application that provides:

- A login page
- A protected survey page with multiple-choice university satisfaction questions
- In-memory storage of survey responses and a simple responses viewer

Features:

- EJS templates (server-side rendering)
- Session-based authentication using `express-session`
- Simple CSS styling in `public/styles.css`

Quick start (Windows PowerShell):

```powershell
# Install dependencies
npm install

# Start in development (requires nodemon)
npm run dev

# Or run normally
npm start
```

Open http://localhost:3000 in your browser.

Default credentials:

- Username: admin
- Password: password

Notes:

- Survey responses are saved to `data/responses.json` so they persist across server restarts.
- Replace the session secret in `app.js` with a secure value for production.

If you prefer temporary, in-memory-only storage (no file), remove the `data` folder or the persistence code in `app.js`.
