# Poll Master Bot

Interactive polls and surveys bot for Slack.

## Features

- 📊 **Interactive Polls**: Create polls with button-based voting
- 📈 **Real-time Updates**: Vote counts update instantly
- 🎨 **Visual Progress Bars**: See results at a glance
- 📤 **Export Results**: Share poll results summaries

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
```

### Installation

```bash
npm install
npm run build
npm start
```

## Usage

### Create a Poll

Use `/poll` to open the poll creation modal:

1. Enter your question
2. Enter poll options (one per line)
3. Click "Create"

Example:
```
Question: Where should we have lunch?
Options:
Pizza
Sushi
Burgers
Salad
```

### Vote on a Poll

Click any option button to vote. Click again to unvote.

### View Results

Use `/poll-results` to show a formatted results summary for the latest poll in the channel.

## Features

- **Multi-choice Voting**: Users can change their vote anytime
- **Real-time Visualization**: Progress bars update with each vote
- **Lightweight**: No database required - polls stored in memory
- **Simple Interface**: Intuitive button-based voting

## Deployment

### Docker

```bash
docker build -t poll-master-bot .
docker run -p 3000:3000 --env-file .env poll-master-bot
```

### AWS Lambda

See the main repository's serverless deployment guide.

## Limitations

- Polls are stored in memory and will be lost on restart
- For persistent polls, consider adding database integration
- Anonymous voting tracks votes internally but doesn't show who voted

## Security

- Slack handles all authentication
- No personal data is stored beyond vote tracking
- Use environment variables for all secrets

## License

MIT

