# Deploy Helper Bot

Deployment assistant bot for Slack that manages deployment workflows and approvals.

## Features

- 🚀 **Slash Command Deployments**: Trigger deployments directly from Slack
- 🔐 **Approval Workflows**: Require approvals for production deployments
- 📊 **Status Tracking**: Real-time deployment status updates
- ⏮️ **Rollback Support**: Quick rollback with confirmation prompts
- 🔗 **CI/CD Integration**: Webhook support for CI/CD systems

## Quick Start

### Prerequisites

- Node.js 18+
- Slack App with Bot Token and Signing Secret
- Required Slack permissions: `chat:write`, `commands`
- CI/CD system that can trigger deployments (GitHub Actions, CircleCI, Jenkins, etc.)

### Configuration

Create a `.env` file:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
PORT=3000

# Deployment configuration
DEPLOY_CHANNEL=deployments
APPROVAL_REQUIRED=true
ALLOWED_ENVIRONMENTS=staging,production
```

### Installation

```bash
npm install
npm run build
npm start
```

## Usage

### Deploy Command

```
/deploy <environment> <branch>
```

Examples:
- `/deploy staging main`
- `/deploy production release-v2.0`

### Rollback Command

```
/rollback <environment> <version>
```

Examples:
- `/rollback production v1.9.0`
- `/rollback staging abc123`

### Approval Workflow

When `APPROVAL_REQUIRED=true` for production:
1. User runs `/deploy production main`
2. Bot posts approval request to deployment channel
3. Authorized users click "Approve" or "Reject"
4. Deployment proceeds or is cancelled

### CI/CD Webhook Integration

Configure your CI/CD system to send webhooks to the bot:

```bash
POST http://your-bot-url:3000/webhook
Content-Type: application/json

{
  "deploymentId": "deploy_xxx",
  "status": "success",
  "url": "https://github.com/org/repo/actions/runs/123"
}
```

## Integration Examples

### GitHub Actions

Add a workflow step to notify Slack:

```yaml
- name: Notify Slack
  run: |
    curl -X POST ${{ secrets.DEPLOY_BOT_URL }}/webhook \
      -H "Content-Type: application/json" \
      -d '{"deploymentId":"${{ env.DEPLOY_ID }}","status":"success"}'
```

### CircleCI

Use CircleCI's Slack notification orb or custom webhook call.

### Jenkins

Use Jenkins' post-build HTTP request plugin.

## Security

- Limit deployment permissions to specific channels/users
- Use webhook signing for CI/CD integrations
- Rotate Slack tokens regularly
- Audit deployment logs
- Implement role-based access control

## Configuration Options

| Variable | Default | Description |
|----------|---------|-------------|
| `DEPLOY_CHANNEL` | `deployments` | Channel for deployment notifications |
| `APPROVAL_REQUIRED` | `false` | Require approval for production |
| `ALLOWED_ENVIRONMENTS` | `staging,production` | Comma-separated environments |

## License

MIT

