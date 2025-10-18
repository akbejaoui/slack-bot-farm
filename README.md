# Slack Bot Farm 🤖

An open-source collection of production-ready Slack bots for developer productivity, code reviews, team polls, deployment management, and cloud cost monitoring.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

## 🎯 Features

This monorepo contains **5 specialized Slack bots**, each independently deployable:

### 1. 📊 Standup Bot
Automate daily standups with scheduled prompts, response collection, and team summaries.

**Key Features:**
- Scheduled standup reminders
- Interactive modal-based updates
- Automatic summary generation
- Jira/Linear integration support

### 2. 👀 Code Review Assistant
Keep code reviews moving with automated reminders and celebrations.

**Key Features:**
- Pending PR review reminders
- Merged PR celebrations
- GitHub/GitLab webhook integration
- Review metrics tracking

### 3. 📈 Poll Master
Create interactive polls and surveys with real-time results.

**Key Features:**
- Button-based voting
- Real-time vote visualization
- Anonymous voting option
- Export results as CSV

### 4. 🚀 Deploy Helper
Manage deployments directly from Slack with approval workflows.

**Key Features:**
- Slash command deployments
- Approval workflows for production
- Rollback with confirmation
- CI/CD webhook integration

### 5. 💰 Cost Guardian
Monitor cloud spending with automated alerts and optimization tips.

**Key Features:**
- Daily/weekly cost summaries
- Anomaly detection
- Budget threshold alerts
- Cost optimization recommendations
- AWS, GCP, Azure support

## 🏗️ Architecture

Built with:
- **TypeScript** - Type-safe, maintainable code
- **Slack Bolt** - Official Slack framework
- **Turborepo** - Fast monorepo builds
- **No Database** - Stateless design for simplicity
- **Block Kit** - Rich, reusable message templates

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Slack workspace with admin access
- Slack App credentials (Bot Token & Signing Secret)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/slack-bot-farm.git
cd slack-bot-farm

# Install dependencies
npm install

# Build all packages
npm run build
```

### Configure a Bot

Each bot has its own configuration. Copy the example:

```bash
cd packages/bot-standup
cp .env.example .env
# Edit .env with your Slack credentials
```

### Run Locally

```bash
cd packages/bot-standup
npm run dev
```

### Deploy with Docker

```bash
cd infrastructure/docker
cp .env.example .env
# Edit .env with your credentials
docker-compose up -d
```

### Deploy to AWS Lambda

```bash
cd infrastructure/serverless
serverless deploy --config serverless.standup.yml
```

## 📦 Project Structure

```
bot-farm/
├── packages/
│   ├── core/                    # Shared utilities & Block Kit templates
│   ├── bot-standup/             # Daily standup automation
│   ├── bot-code-review/         # PR review assistant
│   ├── bot-poll-master/         # Interactive polls
│   ├── bot-deploy-helper/       # Deployment management
│   └── bot-cost-guardian/       # Cloud cost monitoring
├── infrastructure/
│   ├── docker/                  # Docker configs
│   └── serverless/              # AWS Lambda configs
├── turbo.json                   # Turborepo configuration
└── package.json                 # Workspace root
```

## 🔧 Configuration

Each bot uses environment variables for configuration. See individual bot READMEs:

- [Standup Bot Configuration](packages/bot-standup/README.md)
- [Code Review Assistant Configuration](packages/bot-code-review/README.md)
- [Poll Master Configuration](packages/bot-poll-master/README.md)
- [Deploy Helper Configuration](packages/bot-deploy-helper/README.md)
- [Cost Guardian Configuration](packages/bot-cost-guardian/README.md)

## 🎨 Block Kit Templates

All bots use shared Block Kit templates from the core package:

```typescript
import { pollMessage, PollOption } from '@bot-farm/core';

const options: PollOption[] = [
  { id: '1', text: 'Option 1', votes: 0 },
  { id: '2', text: 'Option 2', votes: 0 },
];

const blocks = pollMessage('What should we have for lunch?', options, false, 'poll_123');
```

Templates are organized by category:
- `common/` - Reusable blocks (headers, buttons, dividers)
- `standup/` - Standup-specific templates
- `polls/` - Poll visualization templates
- `code-review/` - PR notification templates
- `deploy/` - Deployment status templates
- `cost/` - Cost alert templates

## 🔐 Security

- **Never commit secrets** - Use `.env` files (gitignored)
- **Signing secret verification** - All requests verified
- **Least privilege** - Minimal Slack permissions
- **Rate limiting** - Built-in request throttling
- **Token rotation** - Regular credential updates

## 🧪 Development

### Build all packages

```bash
npm run build
```

### Run tests

```bash
npm test
```

### Lint code

```bash
npm run lint
```

### Format code

```bash
npm run format
```

## 📚 Documentation

- [Contributing Guide](CONTRIBUTING.md)
- [Deployment Guide](infrastructure/docker/README.md)
- [Serverless Deployment](infrastructure/serverless/README.md)
- [Security Best Practices](SECURITY.md)

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on:

- Code of Conduct
- Development setup
- Pull request process
- Coding standards

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Slack Bolt](https://slack.dev/bolt-js/)
- Powered by [Turborepo](https://turbo.build/)
- Inspired by the amazing Slack bot community

## 🐛 Issues & Support

- Report bugs via [GitHub Issues](https://github.com/yourusername/slack-bot-farm/issues)
- Feature requests welcome
- Community support via Discussions

## 🗺️ Roadmap

- [ ] Microsoft Teams adapter
- [ ] Discord support
- [ ] Web dashboard for bot management
- [ ] Pre-built Docker images
- [ ] Terraform modules
- [ ] More bot templates

---

Made with ❤️ for the open-source community

