# Quick Start Guide

Get up and running with Slack Bot Farm in 5 minutes.

## Prerequisites

- ✅ Node.js 18 or higher
- ✅ npm (comes with Node.js)
- ✅ Slack workspace (free tier works)
- ✅ 10 minutes of your time

## Step 1: Create a Slack App

1. Go to [Slack API](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Name it (e.g., "Standup Bot")
4. Select your workspace

### Configure Permissions

Under "OAuth & Permissions", add these Bot Token Scopes:
- `chat:write` - Send messages
- `commands` - Use slash commands
- `users:read` - Read user info (optional)

### Install to Workspace

1. Click "Install to Workspace"
2. Authorize the app
3. Copy the **Bot User OAuth Token** (starts with `xoxb-`)

### Get Signing Secret

1. Go to "Basic Information"
2. Under "App Credentials", copy **Signing Secret**

## Step 2: Clone and Install

```bash
# Clone the repository
git clone https://github.com/yourusername/slack-bot-farm.git
cd slack-bot-farm

# Install dependencies
npm install

# Build all packages
npm run build
```

## Step 3: Configure Your First Bot

Let's start with the Standup Bot:

```bash
cd packages/bot-standup
cp .env.example .env
```

Edit `.env`:

```env
SLACK_BOT_TOKEN=xoxb-your-token-here
SLACK_SIGNING_SECRET=your-signing-secret-here
PORT=3000
STANDUP_CHANNEL=general
```

## Step 4: Configure Slash Commands in Slack

1. Go back to your Slack App settings
2. Click "Slash Commands"
3. Click "Create New Command"
4. For Standup Bot:
   - **Command**: `/standup`
   - **Request URL**: `http://your-server:3000/slack/events` (use ngrok for local testing)
   - **Short Description**: "Open standup modal"
   - Click "Save"

## Step 5: Run the Bot

```bash
npm run dev
```

You should see:
```
⚡️ Bot is running on port 3000
🎯 Standup Bot is running
```

## Step 6: Test in Slack

1. Go to your Slack workspace
2. Type `/standup` in any channel
3. Fill out the modal
4. Submit!

🎉 **Congratulations!** Your first bot is working!

## Next Steps

### Run More Bots

Each bot can run independently:

```bash
# Code Review Assistant
cd packages/bot-code-review
npm run dev

# Poll Master
cd packages/bot-poll-master
npm run dev

# Deploy Helper
cd packages/bot-deploy-helper
npm run dev

# Cost Guardian
cd packages/bot-cost-guardian
npm run dev
```

### Deploy with Docker

```bash
cd infrastructure/docker
cp .env.example .env
# Edit .env with all bot credentials
docker-compose up -d
```

### Deploy to AWS Lambda

See [Serverless Deployment Guide](infrastructure/serverless/README.md)

## Local Development with ngrok

For local testing with Slack, use ngrok:

```bash
# Install ngrok
brew install ngrok

# Start your bot
npm run dev

# In another terminal, expose it
ngrok http 3000

# Use the ngrok URL in Slack App settings:
# https://abc123.ngrok.io/slack/events
```

## Troubleshooting

### "Invalid signing secret"

- Verify `SLACK_SIGNING_SECRET` is correct
- Check for extra spaces or quotes

### "Token invalid"

- Verify `SLACK_BOT_TOKEN` is correct
- Token should start with `xoxb-`
- Reinstall app if token changed

### "Not receiving events"

- Check Request URL in Slack App settings
- Verify bot is running and accessible
- Check ngrok tunnel is active (for local dev)

### Port already in use

Change the port in `.env`:
```env
PORT=3001
```

## Common Commands

```bash
# Build everything
npm run build

# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm test

# Clean build artifacts
npm run clean
```

## Getting Help

- 📖 Read the [full documentation](README.md)
- 🐛 [Report issues](https://github.com/yourusername/slack-bot-farm/issues)
- 💬 [Ask questions](https://github.com/yourusername/slack-bot-farm/discussions)
- 📧 Email: [your-email@domain.com]

## What's Next?

- ⚙️ Customize bot behavior
- 🎨 Modify Block Kit templates
- 🚀 Deploy to production
- 🤝 Contribute improvements

Happy bot building! 🤖

