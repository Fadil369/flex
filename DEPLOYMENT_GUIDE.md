# BrainSAIT Flex Plugin - Deployment Guide

## Overview

This guide walks you through deploying the BrainSAIT Flex Plugin with integrated Webchat 3.x, Cloudflare Workers backend, and automated CI/CD pipelines.

**Quick Status:**
- ✅ Plugin: Built and ready (464 KiB)
- ✅ Backend: Cloudflare Workers with KV, D1, R2, Durable Objects
- ✅ Webchat: 3.x integration configured
- ✅ CI/CD: GitHub Actions pipeline ready
- ✅ Zone: elfadil.com (verified)

---

## Step 1: Setup GitHub Secrets

### Required Secrets

Add these to your GitHub repo: **Settings → Secrets and variables → Actions**

#### Twilio Secrets
```
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
```
- Get from: https://console.twilio.com

#### Cloudflare Secrets
```
CLOUDFLARE_API_TOKEN=...
CLOUDFLARE_ACCOUNT_ID=...
```
- Get API Token from: https://dash.cloudflare.com/profile/api-tokens
- Get Account ID from: https://dash.cloudflare.com (bottom left)

### Permissions for Cloudflare API Token
- ✅ Edit Cloudflare Workers
- ✅ Edit Zone Settings
- ✅ Read Account Settings

---

## Step 2: Build and Test Locally

### Install Dependencies
```bash
cd plugin-name
npm install

cd ../brainsait-backend
npm install
```

### Run Development Build
```bash
cd plugin-name
npm run dev
```

### Test Backend Locally
```bash
cd brainsait-backend
wrangler dev
```

### Run Production Build
```bash
cd plugin-name
twilio flex:plugins:build
```

Expected output:
```
Plugin plugin-name was successfully compiled with some warnings.
3 files were compiled:
  - plugin-name.js (464 KiB)
  - plugin-name.js.LICENSE.txt
  - plugin-name.js.map
```

---

## Step 3: Deploy via CI/CD

### Automatic Deployment (Recommended)

**Trigger on push to `main`:**
```bash
git add .
git commit -m "feat: Your enhancement"
git push origin main
```

**What happens automatically:**
1. Plugin builds and tests
2. Backend builds and tests
3. Cloudflare Workers deployment
4. Twilio plugin deployment
5. Post-deployment health checks

**Monitor deployment:**
- Go to: GitHub repo → **Actions** tab
- Watch: "Build & Deploy BrainSAIT Platform" workflow

### Manual Deployment

If needed, deploy manually:

#### Cloudflare Backend
```bash
cd brainsait-backend
wrangler deploy
```

#### Twilio Plugin
```bash
cd plugin-name
twilio flex:plugins:deploy --major --changelog "Manual deploy"
twilio flex:plugins:release --plugin plugin-name@1.0.0
```

---

## Step 4: Post-Deployment Verification

### Health Checks
```bash
# API Health
curl https://api.elfadil.com/health

# Agents Endpoint
curl https://api.elfadil.com/agents

# Metrics
curl https://api.elfadil.com/metrics
```

### Flex UI Access
1. Go to: https://flex.twilio.com
2. Login with your Twilio credentials
3. Verify custom plugin is loaded
4. Test BrainSAIT Analytics component

### Webchat Testing
1. Go to: https://console.twilio.com
2. Navigate: **Flex → Channel management → Webchat**
3. Click: **Launch Demo**
4. Send test message
5. Accept task in Flex UI
6. Verify end-to-end chat flow

---

## Step 5: Webchat 3.x Setup

### Create Deployment Key
1. **Console** → **Flex** → **Channel management** → **Webchat**
2. Click **Create Deployment Key**
3. **Friendly name:** BrainSAIT Chat Widget
4. **Allowed origins:**
   - https://elfadil.com
   - https://www.elfadil.com
   - https://demo.flex.twilio.com
5. **Fingerprint sensitivity:** IP address (recommended)
6. Click **Create Deployment Key**

### Connect to Messaging Address
1. **Console** → **Flex** → **Channel management** → **Messaging**
2. Click **Create new address**
3. **Address type:** Chat
4. **Address implementation:** Conversations
5. **Deployment key SID:** Select your key
6. **Integration type:** Studio
7. **Studio Flow:** Chat Flow
8. Click **Create Address**

### Embed Code
1. Go back to **Webchat** tab
2. Find your deployment key, click **edit**
3. Scroll to **Embed code**
4. Copy both `<script>` tags
5. Add to your website's `<head>` and `<body>`

---

## Step 6: Backend Configuration

### Environment Variables

Set in `brainsait-backend/wrangler.toml`:

```toml
[env.production]
vars = { ENVIRONMENT = "production", LOG_LEVEL = "info" }

[env.staging]
vars = { ENVIRONMENT = "staging", LOG_LEVEL = "debug" }
```

### Database Schema

Auto-migrated on first deployment. Check at:
```bash
wrangler d1 list
wrangler d1 info brainsait-db
```

### Workers KV Bindings

Available in code:
```typescript
const cache = env.BRAINSAIT_KV;
await cache.put(key, value, { expirationTtl: 3600 });
```

### R2 Storage

Available in code:
```typescript
const bucket = env.BRAINSAIT_R2;
await bucket.put(key, stream);
```

---

## Troubleshooting

### Plugin Build Warnings
Normal warnings about bundle size. To reduce:
```bash
# Use dynamic imports
const Component = lazy(() => import('./Heavy'));

# Or code-split routes
const routes = [
  { path: '/', component: lazy(() => import('./routes/Home')) }
];
```

### Deployment Fails
1. Check **GitHub Actions** logs
2. Verify **secrets** are set correctly
3. Check **Twilio** and **Cloudflare** API tokens are valid
4. Ensure **zone elfadil.com** is verified

### Webchat Not Loading
1. Verify **deployment key** is active
2. Check **allowed origins** include your domain
3. Verify **embed code** is in correct locations
4. Check **browser console** for errors

### Backend Errors
1. Check **Cloudflare Workers** logs: `wrangler tail`
2. Verify **D1 database** is bound: `wrangler d1 list`
3. Test **KV storage**: `wrangler kv:key list`

---

## Monitoring & Logs

### Cloudflare Workers Logs
```bash
wrangler tail --env production
```

### Twilio Plugin Logs
Access via: **Console → Flex → Settings → Plugins**

### GitHub Actions Logs
**Repo → Actions → Select workflow → View detailed logs**

---

## Rollback

If deployment fails or issues arise:

### Rollback Plugin
```bash
twilio flex:plugins:list
twilio flex:plugins:release --plugin plugin-name@<previous-version>
```

### Rollback Backend
```bash
wrangler rollback
```

---

## Security Best Practices

- ✅ Never commit secrets to git
- ✅ Use GitHub Secrets for all credentials
- ✅ Enable Fingerprint sensitivity in Webchat
- ✅ Use IP-based restrictions on KV/D1
- ✅ Rotate API tokens quarterly
- ✅ Monitor Dependabot alerts

---

## Support Resources

- **Twilio Flex Docs:** https://www.twilio.com/docs/flex
- **Webchat Setup:** https://www.twilio.com/docs/flex/developer/conversations/webchat/setup
- **Cloudflare Workers:** https://developers.cloudflare.com/workers/
- **GitHub Actions:** https://docs.github.com/en/actions

---

## Deployment Checklist

- [ ] GitHub repo created with name `flex`
- [ ] All secrets added to GitHub
- [ ] Local builds successful
- [ ] CI/CD workflow triggered and passed
- [ ] Cloudflare backend deployed
- [ ] Twilio plugin deployed and released
- [ ] Health checks passing
- [ ] Webchat widget tested
- [ ] Browser console shows no errors
- [ ] Production ready ✅

---

**Deployed:** January 4, 2025  
**Zone:** elfadil.com  
**API:** https://api.elfadil.com  
**Status:** 🟢 Production Ready
