# Code Review Assistant Bot

Slack bot that reminds reviewers of pending PRs and celebrates merged PRs.

## Features

- 👀 **Review Reminders**: Automated reminders for pending PR reviews
- 🎉 **Merge Celebrations**: Celebrate when PRs are merged
- 📊 **Status Command**: Check your pending reviews on demand

## Quick Start

### Prerequisites

- Node.js 18+
- Slack App with Bot Token and Signing Secret
- GitHub Personal Access Token
- Required Slack permissions: `chat:write`, `commands`
- Required GitHub permissions: `repo` (read access to pull requests)

### Configuration

Create a `.env` file:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
PORT=3000

# GitHub configuration
GITHUB_TOKEN=ghp_your-github-token
GITHUB_ORG=your-org
GITHUB_REPOS=your-org/repo1,your-org/repo2

# Channel configuration
REVIEW_CHANNEL=engineering

# Reminder schedule (cron format)
REMINDER_SCHEDULE=0 10,15 * * 1-5

# GitHub <-> Slack user mapping (JSON format)
GITHUB_SLACK_MAPPING={"githubuser1":"U123456","githubuser2":"U789012"}
```

### Installation

```bash
npm install
npm run build
npm start
```

## Usage

### Slash Command

- `/review-status` - Check your pending PR reviews

### Automated Features

- **Review Reminders**: Bot sends DMs with pending PRs based on schedule
- **Merge Celebrations**: Bot posts to channel when PRs are merged

## User Mapping

Map GitHub usernames to Slack user IDs in the `GITHUB_SLACK_MAPPING` environment variable:

```json
{
  "octocat": "U01234567",
  "johndoe": "U98765432"
}
```

To find Slack user IDs, use the Slack API or click on a user profile and view "More" → "Copy member ID".

## Security

- Store GitHub tokens securely
- Use fine-grained personal access tokens with minimal scopes
- Regularly rotate tokens
- Never commit `.env` files

## License

MIT

