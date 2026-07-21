# Pitch Platform — Deployment Guide

This guide covers deploying the Pitch platform to:

- **Option 1 — IBM Cloud Code Engine** (recommended for IBM teams)
- **Option 2 — Railway** (fastest path to a live URL)

Both options use the same Docker image. Build it once, deploy anywhere.

---

## Architecture

```
Browser → https://your-app.domain/
         ├── /* (static)   → Express serves dist/
         └── /llm/*        → Express proxy → api.anthropic.com
                              (strips Origin/Referer, injects API key)
```

The Express server in `server.js` replicates the Vite dev proxy exactly.
The browser code calls `/llm/v1/messages` — no changes needed between dev and prod.

---

## Prerequisites

- Docker installed and running (`docker --version`)
- An Anthropic API key (`YOUR_ANTHROPIC_API_KEY_HERE`)
- For IBM Code Engine: IBM Cloud CLI + Code Engine plugin
- For Railway: Railway CLI or a GitHub account

---

## Step 0 — Verify the build locally

Before deploying, confirm the Docker image builds and runs correctly on your machine.

```bash
# Build the image
docker build -t pitch-platform .

# Run it locally (replace YOUR_ANTHROPIC_API_KEY_HERE with your real key)
docker run -p 3000:3000 \
  -e LLM_API_KEY=YOUR_ANTHROPIC_API_KEY_HERE \
  pitch-platform

# Open http://localhost:3000 — should load the full app
```

If the app loads and AI features work, the image is ready to deploy.

---

## Option 1 — IBM Cloud Code Engine

### 1.1 Install prerequisites

```bash
# IBM Cloud CLI
curl -fsSL https://clis.cloud.ibm.com/install/osx | sh

# Code Engine plugin
ibmcloud plugin install code-engine
```

### 1.2 Log in and target your region

```bash
ibmcloud login --sso
ibmcloud target -r eu-gb -g Default   # change region/group as needed
```

### 1.3 Create a Code Engine project (one-time)

```bash
ibmcloud ce project create --name pitch-platform
ibmcloud ce project select --name pitch-platform
```

### 1.4 Push the image to IBM Container Registry

```bash
# Log Docker into ICR
ibmcloud cr login

# Tag and push (replace <namespace> with your ICR namespace)
ibmcloud cr namespace-add pitch
docker tag pitch-platform uk.icr.io/pitch/pitch-platform:latest
docker push uk.icr.io/pitch/pitch-platform:latest
```

### 1.5 Create the application

```bash
ibmcloud ce application create \
  --name pitch-platform \
  --image uk.icr.io/pitch/pitch-platform:latest \
  --port 3000 \
  --min-scale 1 \
  --max-scale 3 \
  --env LLM_API_KEY=YOUR_ANTHROPIC_API_KEY_HERE
```

> **Security:** The `--env` flag is safe here — it stores the value as a Code Engine secret,
> not in any file or image layer.

### 1.6 Get the live URL

```bash
ibmcloud ce application get --name pitch-platform --output url
```

Your app is live at that URL. Share it with colleagues.

### 1.7 Update after code changes

```bash
# Rebuild and push
docker build -t pitch-platform .
docker tag pitch-platform uk.icr.io/pitch/pitch-platform:latest
docker push uk.icr.io/pitch/pitch-platform:latest

# Deploy the new image
ibmcloud ce application update \
  --name pitch-platform \
  --image uk.icr.io/pitch/pitch-platform:latest
```

---

## Option 2 — Railway

Railway is the fastest route to a shareable URL. No Docker Hub account needed —
Railway builds the image itself from your GitHub repo.

### Method A — Deploy from GitHub (recommended, zero CLI needed)

1. Push this repository to GitHub (make sure `.env` is in `.gitignore` — it is)
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repository
4. Railway detects `Dockerfile` and `railway.toml` automatically
5. Go to **Variables** → **Add variable**:
   - Key: `LLM_API_KEY`
   - Value: `YOUR_ANTHROPIC_API_KEY_HERE`
6. Click **Deploy** → Railway builds the image and gives you a public URL in ~2 minutes

### Method B — Deploy via Railway CLI

```bash
# Install
npm install -g @railway/cli

# Log in
railway login

# From your project directory
railway init          # creates a new Railway project
railway up            # builds and deploys

# Set the API key
railway variables set LLM_API_KEY=YOUR_ANTHROPIC_API_KEY_HERE

# Get your URL
railway domain
```

### Custom domain on Railway

```bash
railway domain add pitch.yourcompany.com
```
Then add the CNAME record Railway shows you to your DNS provider.

---

## Environment variables reference

| Variable | Required | Description |
|---|---|---|
| `LLM_API_KEY` | ✅ Yes | Anthropic API key — **never commit this** |
| `PORT` | No | Port to listen on (default: `3000`, auto-set by Railway/Code Engine) |
| `HOST` | No | Bind address (default: `0.0.0.0` — required for containers) |

---

## Security notes

- The API key is **never in the Docker image** — it is injected at runtime via environment variables
- The proxy strips `Origin` and `Referer` headers before forwarding to Anthropic
- The container runs as a non-root user (`pitch`) — compliant with IBM container security policy
- TLS is handled by the platform (Railway/Code Engine terminates HTTPS at the edge)
- The `.env` file is in `.gitignore` and `.dockerignore` — it will never be committed or bundled

---

## Updating the Anthropic API key

### IBM Code Engine
```bash
ibmcloud ce application update \
  --name pitch-platform \
  --env LLM_API_KEY=YOUR_NEW_API_KEY_HERE
```

### Railway
Go to **Project → Variables → LLM_API_KEY → Edit**. Railway redeploys automatically.

---

## Local development (no Docker)

For day-to-day development, continue using the Vite dev server:

```bash
pnpm dev
# Open http://127.0.0.1:5173
```

The `.env` file holds your local API key. This never gets deployed.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| App loads but AI returns errors | `LLM_API_KEY` not set or wrong | Check environment variable in dashboard |
| `401 CORS error` from Anthropic | Proxy not running — hitting Anthropic directly | Ensure traffic goes via `/llm/` route, not direct |
| App doesn't load | Build failed | Check build logs; run `docker build .` locally first |
| Cold start delay (Railway free tier) | Free tier sleeps after inactivity | Upgrade to Railway Starter ($5/mo) for always-on |
| IBM CR push fails | Not logged in to ICR | Run `ibmcloud cr login` again |
