# Soudha’26

Website, registration, ID cards and admin panel. Needs Node.js 18 or newer. No npm install.

## Run
1. Copy `.env.example` to `.env` and set `UPI_ID` and `ADMIN_PASSWORD`.
2. Run `node server.js` (Windows: double-click `start.bat`).
3. Open http://localhost:3000 (admin: http://localhost:3000/admin.html).

Opening the HTML files directly shows the design, but registration, ID cards and admin need the server.

## Pages
- `index.html` home, with its 3D city background
- other pages use the animated background in `js/fx.js`
- `events/*.html` one page per event
- `workshops/*.html` one page per workshop
- `register.html` registration and UPI payment
- `ticket.html` participant ID card
- `admin.html` organiser panel

## Edit content
Everything is in `public/js/data.js`:
- `INFO`: team size, entry fee, prizes and co-ordinators for each event.
- `WS_FEE`: workshop fees. `0` means included in the pass.
- `fees`: the pass, stay and food amounts.

After a change, restart `node server.js` (on Vercel, commit to GitHub) and refresh the page.
A new event also needs a page: copy any file in `events/` and change its `data-id`, title and heading.

## Images you need to add
- `public/assets/gallery/1.jpg` to `8.jpg`
- `public/assets/soudha2K27.png`

## Settings
`UPI_ID`, `UPI_NAME`, `ADMIN_PASSWORD`, `PORT`, `DATA_DIR`, `TRUST_PROXY` (set 1 only behind a hosting proxy), `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `WEBHOOK_URL`.
Without `ADMIN_PASSWORD`, a random one is saved in `data/admin-password.txt`.

## Data and hosting
Local or VPS: registrations are in `data/registrations.json`, with `registrations.log.jsonl` and `registrations.backup.json` beside it.
Vercel: connect Upstash Redis and set `UPI_ID`, `UPI_NAME` and `ADMIN_PASSWORD` (10+ characters) in the project settings, then redeploy. Without the database the registration API refuses to run.
Never upload `.env` or the `data` folder to GitHub.
Download the CSV from the admin panel regularly as a backup.

## Payments
UPI payments are not confirmed automatically. Check each UTR in your bank or UPI statement, then press Verify in the admin panel.
