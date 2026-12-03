# Prompt Vault – Frontend (React + Vite)

Deploy on **Vercel**.

## Vercel settings
| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Environment variable (Vercel → Settings → Environment Variables)
| Key | Value |
|---|---|
| `VITE_API_URL` | Your Render backend URL, e.g. `https://prompt-vault-api.onrender.com` (no `/` at the end) |

After changing an environment variable, **redeploy** so the new value is built in.

## Run locally
```bash
cp .env.example .env
npm install
npm run dev
```
