# Customer support chat — installation notes

This project uses the existing React + Vite frontend and Express backend. The support feature adds:

- A floating **Chat with us** button on public pages.
- Visitor-to-admin messaging stored per frontend app in `server/data/<app>/chats.json`.
- An authenticated **Support Inbox** at `/admin/chat`.
- Automatic refresh every 2.5 seconds (near-real-time polling; it does not require a third-party chat service).

## Files added or changed

**Added**
- `server/src/routes/chat.js` — public visitor endpoints and authenticated admin inbox/reply endpoints.
- `jacksonapp/client/src/components/ChatWidget.jsx` — public chat window.
- `jacksonapp/client/src/pages/AdminChat.jsx` — admin inbox.

**Changed**
- `server/src/index.js` — mounts the chat API for each app namespace.
- `jacksonapp/client/src/api.js` — chat API calls.
- `jacksonapp/client/src/App.jsx` — admin inbox route.
- `jacksonapp/client/src/components/AdminNav.jsx` — Support Inbox navigation link.
- `jacksonapp/client/src/components/Layout.jsx` — floating visitor chat widget.
- `jacksonapp/client/src/App.css` — chat styling.

## Run locally

1. Extract the project ZIP.
2. In `uk49scommonserver/server`, copy `.env.example` to `.env`, then change the admin username, admin password, `JWT_SECRET`, and scrape secret to strong private values. Do not publish `.env`. Open a terminal in that folder and run `npm install` (or `npm ci`), then `npm start`.
3. Open a second terminal in `uk49scommonserver/jacksonapp/client` and run `npm install` (or `npm ci`), then `npm run dev`.
4. Open the Vite address shown in the terminal. The included example environment uses port `5057`, matching the Vite proxy. If you use a different Express port, update `client/vite.config.js` to match.
5. Visit `/admin/login`, sign in with the admin credentials you set in `.env`, then open **Support Inbox**. Visitors can use the floating chat button on public pages.

## Before public deployment

- Configure a strong, unique `JWT_SECRET` and strong admin username/password environment variables on the server. Do not commit `.env` or share its contents.
- Use HTTPS.
- The current chat store is a JSON file, consistent with the existing project data store. For high traffic or multiple server instances, migrate chat storage to a database and use WebSockets or a managed realtime service.
- Polling every 2.5 seconds gives quick updates but is not instant push delivery. Server uptime and deployment persistence are required for messages to remain available.
- Add rate limiting, spam controls, retention/deletion policy, and backups before opening the chat publicly. The visitor identity is a browser-generated ID, not verified identity.

## App namespace

The current client defaults to `/app2` in `src/api.js`, so chat conversations are stored in `server/data/app2/chats.json`. If you build the other frontend with `VITE_APP_PREFIX=/app1`, its conversations are stored separately in `server/data/app1/chats.json`.
