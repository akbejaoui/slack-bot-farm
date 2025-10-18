# Standup Bot

Daily standup automation bot for Slack teams.

## Features

- 📅 **Scheduled Reminders**: Automatic standup prompts at configured times
- 📝 **Easy Updates**: Collect standup updates via interactive modal
- 📊 **Auto-Summaries**: Generate threaded summaries for the team
- 🔗 **Integrations**: Link to Jira/Linear tickets (configurable)

## Quick Start

### Prerequisites

- Node.js 18+
- Slack App with Bot Token and Signing Secret
- Required Slack permissions: `chat:write`, `commands`

### Configuration

Create a `.env` file:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
PORT=3000

# Optional configuration
STANDUP_CHANNEL=general
STANDUP_TIME=0 9 * * 1-5  # 9 AM Mon-Fri (cron format)
SUMMARY_TIME=0 17 * * 1-5  # 5 PM Mon-Fri (cron format)
```

### Installation

```bash
npm install
npm run build
npm start
```

### Development

```bash
npm run dev
```

## Usage

### Slash Command

Use `/standup` to open the standup modal and submit your update.

### Button

Click the "Share Update" button in the reminder message to open the modal.

### Modal Fields

- **What did you accomplish yesterday?** - List your completed tasks
- **What are you working on today?** - List your planned tasks
- **Any blockers?** - (Optional) Describe any blockers

## Deployment

### Docker

```bash
docker build -t standup-bot .
docker run -p 3000:3000 --env-file .env standup-bot
```

### AWS Lambda

See the main repository's serverless deployment guide.

## Security

- Never commit `.env` files
- Use environment variables for all secrets
- Regularly rotate Slack tokens
- Follow least privilege principle for Slack permissions

## License

MIT

