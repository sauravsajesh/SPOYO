<div align="center">
  <img src="./frontend/public/logo.png" alt="SPOYO Logo" width="150" />
  <h1>SPOYO</h1>
  <p><strong>Playlist Converter: Spotify ↔ YouTube</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </p>
</div>

---

SPOYO is a serverless, **100% free-to-host** web application that allows users to instantly convert Spotify playlists into YouTube video playlists without requiring any login.

## 🚀 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15, React, TailwindCSS v4, Framer Motion |
| **Backend API** | Cloudflare Workers |
| **Caching** | Cloudflare KV |
| **Integrations** | Spotify Client Credentials API, YouTube Lightweight HTML Parsing |

---

## 🛠️ Local Development Setup

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn
- Git LFS (for handling image assets)

### 2. Setup Spotify Credentials
You will need a Spotify Developer Account to read playlist data.
1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and create an app.
2. Get the `Client ID` and `Client Secret`.
3. Create a `worker/.dev.vars` file (it is ignored by git) and add:
   ```env
   SPOTIFY_CLIENT_ID="your_client_id"
   SPOTIFY_CLIENT_SECRET="your_client_secret"
   ```

### 3. Running the Backend Worker
The Cloudflare worker handles all API interactions.
```bash
cd worker
npm install
npx wrangler dev
```
> The API will now listen locally on `http://127.0.0.1:8787`.

### 4. Running the Frontend
The Next.js frontend connects to the worker.
```bash
cd frontend
npm install
npm run dev
```
> The site will run on `http://localhost:3000`.

---

## 🧪 Testing

Unit tests run via `vitest` to ensure fuzzy song matching and data normalization work flawlessly.

```bash
cd worker
npx vitest run
```

---

## ☁️ Production Deployment

### Frontend (vercel)
SPOYO's frontend is optimized for zero-config Vercel deployments.
1. Push the repository to GitHub.
2. Import the project in Vercel.
3. ⚠️ **Important**: Set the **Root Directory** setting to `frontend` so Vercel knows where the Next.js app lives.
4. Set the Environment Variable `NEXT_PUBLIC_WORKER_URL` to your production Cloudflare Worker URL.
5. Deploy!

### Backend (Cloudflare Workers)
1. Navigate to the `worker` directory.
2. Authenticate with Cloudflare:
   ```bash
   npx wrangler login
   ```
3. Set your Spotify secrets securely for production:
   ```bash
   npx wrangler secret put SPOTIFY_CLIENT_ID
   npx wrangler secret put SPOTIFY_CLIENT_SECRET
   ```
4. *Optional*: If you wish to use Cloudflare KV for caching matched songs to prevent hitting rate limits, uncomment the `[[kv_namespaces]]` block in `worker/wrangler.toml` and bind your namespace ID.
5. Deploy the worker:
   ```bash
   npx wrangler deploy
   ```

---

<div align="center">
  <p><i>Enjoy your seamlessly converted playlists!</i> 🎵</p>
</div>
