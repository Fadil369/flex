# GitHub Secrets Setup Guide for BrainSAIT Platform

## Required Secrets for CI/CD

Add the following secrets to your GitHub repository:
1. Go to Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Add each secret below

### Twilio Secrets
- **TWILIO_ACCOUNT_SID**: Your Twilio Account SID
  - Find at: https://console.twilio.com
  
- **TWILIO_AUTH_TOKEN**: Your Twilio Auth Token
  - Find at: https://console.twilio.com

### Cloudflare Secrets
- **CLOUDFLARE_API_TOKEN**: Your Cloudflare API Token
  - Create at: https://dash.cloudflare.com/profile/api-tokens
  - Permissions needed: Edit Cloudflare Workers, Zone Settings, Page Rules
  
- **CLOUDFLARE_ACCOUNT_ID**: Your Cloudflare Account ID
  - Find at: https://dash.cloudflare.com (bottom left corner)

## How to Get Secrets

### Twilio
1. Visit https://console.twilio.com
2. Go to Account → API keys & tokens
3. Copy Account SID and Auth Token

### Cloudflare
1. Visit https://dash.cloudflare.com/profile/api-tokens
2. Create API Token with:
   - Edit Cloudflare Workers
   - Edit Zone Settings
   - Read Account Settings
3. Copy Account ID from Dashboard

## Verify Deployment

After pushing to main:
1. Go to Actions tab in GitHub
2. Monitor the "Build & Deploy" workflow
3. Check deployment status:
   - ✅ Plugin build
   - ✅ Backend build
   - ✅ Cloudflare deployment
   - ✅ Twilio deployment
   - ✅ Tests

## Deployment URLs

Once deployed:
- **Flex UI**: https://flex.twilio.com
- **API Endpoint**: https://api.elfadil.com
- **Health Check**: https://api.elfadil.com/health
- **Agents API**: https://api.elfadil.com/agents
