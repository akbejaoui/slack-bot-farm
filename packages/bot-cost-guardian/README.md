# Cost Guardian Bot

Cloud cost monitoring and optimization bot for Slack.

## Features

- 💰 **Cost Summaries**: Automated daily/weekly cost reports
- 🚨 **Anomaly Detection**: Alerts for unusual spending patterns
- 📊 **Budget Tracking**: Monitor spending against budgets
- 💡 **Optimization Tips**: AI-powered cost-saving recommendations
- ☁️ **Multi-Cloud**: Supports AWS, GCP, Azure (AWS implemented)

## Quick Start

### Prerequisites

- Node.js 18+
- Slack App with Bot Token and Signing Secret
- AWS account with Cost Explorer API access
- AWS credentials with `ce:GetCostAndUsage` permissions
- Required Slack permissions: `chat:write`, `commands`

### Configuration

Create a `.env` file:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
PORT=3000

# Cloud provider configuration
COST_PROVIDER=aws
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1

# Cost configuration
COST_CHANNEL=finance
BUDGET_LIMIT=10000
ANOMALY_THRESHOLD=20
SUMMARY_SCHEDULE=0 9 * * 1
```

### Installation

```bash
npm install
npm run build
npm start
```

## Usage

### Slash Commands

- `/cost-summary` - Get current month's cost summary
- `/cost-optimize` - Get cost optimization recommendations

### Automated Features

- **Weekly Summaries**: Scheduled cost reports (default: Monday 9 AM)
- **Budget Alerts**: Notifications when reaching 80% of budget
- **Anomaly Detection**: Daily checks for unusual spending patterns

## AWS IAM Policy

Required IAM policy for Cost Explorer access:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ce:GetCostAndUsage",
        "ce:GetCostForecast"
      ],
      "Resource": "*"
    }
  ]
}
```

## Configuration Options

| Variable | Default | Description |
|----------|---------|-------------|
| `COST_PROVIDER` | `aws` | Cloud provider (`aws`, `gcp`, `azure`) |
| `COST_CHANNEL` | `finance` | Channel for cost notifications |
| `BUDGET_LIMIT` | `10000` | Monthly budget limit (USD) |
| `ANOMALY_THRESHOLD` | `20` | Anomaly threshold (% increase) |
| `SUMMARY_SCHEDULE` | `0 9 * * 1` | Cron schedule for summaries |

## GCP & Azure Support

For GCP and Azure, additional SDKs and credentials are required:

### GCP
```bash
npm install @google-cloud/billing
```

Set `GOOGLE_APPLICATION_CREDENTIALS` environment variable.

### Azure
```bash
npm install @azure/arm-consumption
```

Configure Azure credentials via environment variables.

## Security

- Use IAM roles instead of access keys when possible
- Grant minimal required permissions
- Rotate credentials regularly
- Never commit `.env` files
- Use AWS Secrets Manager for production

## Cost Optimization Features

The bot provides recommendations for:
- Right-sizing underutilized resources
- Storage tier optimization
- Unused resource cleanup
- Reserved instance opportunities
- Spot instance candidates

## License

MIT

