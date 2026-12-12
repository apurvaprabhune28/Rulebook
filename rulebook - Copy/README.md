# The Personal Rulebook

Open `index.html` in a browser for the guest experience. For accounts and optional AI integration, run `node rulebook/server.mjs` from the workspace root using Node.js 20 or newer and open `http://127.0.0.1:8787`. Choose **Log in → Create an account**. Sign-up uses a display name, an email address as the account identifier, and a password. Email verification and password reset are unavailable.

Signed-in writing autosaves to the server. Pending drafts are also cached in the current browser so that interrupted saves can resume after signing into the same account. The **My account** page reports sync status and lets users copy an existing guest journal into an empty account. If two devices save against the same version, the later writer can export their draft and choose which copy to keep.

Account records are encrypted and stored under `rulebook/.rulebook-data/` by default. Keep backups of the data directory and its encryption key. Set `RULEBOOK_DATA_DIR` for a persistent storage location and optionally set `RULEBOOK_DATA_KEY` to a separately managed, base64-encoded 32-byte key. Run a single server process per data directory. Restarting the server clears active sessions, and users can log back in to their saved journal.

For access from a phone or another computer, host the server behind an HTTPS reverse proxy and set `RULEBOOK_PUBLIC_ORIGIN` to the exact public HTTPS origin, such as `https://rulebook.example.com`. Keep the server on loopback and route both the site and its API through that same origin. Use the same hosted address on each device.

Set `RULEBOOK_AI_ENDPOINT` to a trusted OpenAI-compatible chat completions endpoint that accepts JSON mode, `RULEBOOK_AI_MODEL` to your model identifier, and `RULEBOOK_AI_KEY` if your provider requires a key. Keep that key in the server environment. The server listens on loopback. When deploying it behind a reverse proxy, configure HTTPS, authentication and request limits on the proxy before exposing the AI endpoint.

Guest journals and unsynced account drafts are stored in the browser profile. Data export and deletion are available under **Privacy & data**. Guided reflection opens after 15 written career answers or at least 75% of the core prompts in the other chapters, with a minimum of eight. First review the themes and follow-ups, then confirm your interpretation before requesting a draft. Each AI request requires consent. An on-device reflection option suggests themes and follow-ups without sending writing.

The book's **Print / Save as PDF** action opens the browser’s print dialog. Questions, approved rules and explicitly composed insights can be exported as square or story PNGs. On a hosted site, card links carry the selected card text, optional display name and branding preference in the URL fragment. Links are portable and cannot be revoked. Event counts are local to each browser.
