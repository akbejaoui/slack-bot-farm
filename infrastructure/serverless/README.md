# Serverless Deployment Guide

Deploy Slack bots to AWS Lambda using the Serverless Framework.

## Prerequisites

- AWS account with CLI configured
- Serverless Framework installed: `npm install -g serverless`
- Node.js 18+
- Built bot packages (`npm run build`)

## Configuration

1. Copy the template for your bot:
```bash
cp serverless.template.yml serverless.standup.yml
```

2. Update the service name and bot-specific environment variables

3. Create environment variables file or use AWS Systems Manager Parameter Store

## Deployment

### Deploy a single bot

```bash
cd infrastructure/serverless
serverless deploy --config serverless.standup.yml
```

### Deploy to specific stage/region

```bash
serverless deploy --config serverless.standup.yml --stage production --region us-west-2
```

### Deploy all bots

```bash
./deploy-all.sh
```

## Environment Variables

For Lambda, use one of these methods:

### 1. AWS Systems Manager Parameter Store (Recommended)

```bash
aws ssm put-parameter \
  --name /slack-bot/standup/SLACK_BOT_TOKEN \
  --value "xoxb-your-token" \
  --type SecureString
```

Update serverless.yml:
```yaml
provider:
  environment:
    SLACK_BOT_TOKEN: ${ssm:/slack-bot/standup/SLACK_BOT_TOKEN~true}
```

### 2. AWS Secrets Manager

```bash
aws secretsmanager create-secret \
  --name slack-bot-standup \
  --secret-string '{"SLACK_BOT_TOKEN":"xoxb-your-token"}'
```

### 3. Environment variables file (Development only)

Create `.env` file (not recommended for production):
```env
SLACK_BOT_TOKEN=xoxb-your-token
SLACK_SIGNING_SECRET=your-secret
```

## Lambda Handler

Each bot needs a Lambda handler. Create `src/lambda.ts` in your bot package:

```typescript
import { createLambdaHandler } from '../../infrastructure/serverless/lambda-handler';
import { app } from './index'; // Your bot's app instance

export const handler = createLambdaHandler(app);
```

## API Gateway Configuration

After deployment, configure Slack:

1. Get the API Gateway URL from deployment output
2. In Slack App settings, set Request URL to:
   - Events: `https://your-api-id.execute-api.region.amazonaws.com/production/slack/events`
   - Commands: `https://your-api-id.execute-api.region.amazonaws.com/production/slack/commands`

## Monitoring

View logs:
```bash
serverless logs --config serverless.standup.yml --function bot --tail
```

## Cost Optimization

- Use Lambda's free tier (1M requests/month)
- Set appropriate memory and timeout
- Enable Lambda SnapStart for faster cold starts
- Use Lambda reserved concurrency for production

## Troubleshooting

### Timeout errors
Increase timeout in serverless.yml:
```yaml
provider:
  timeout: 60
```

### Memory errors
Increase memory:
```yaml
provider:
  memorySize: 1024
```

### Cold start latency
- Use provisioned concurrency
- Keep functions warm with scheduled events
- Enable SnapStart (Java 11+)

## Security

- Use IAM roles with least privilege
- Store secrets in AWS Secrets Manager or Parameter Store
- Enable CloudWatch Logs encryption
- Use VPC for sensitive operations
- Regular dependency updates

## Cleanup

Remove deployed resources:
```bash
serverless remove --config serverless.standup.yml
```

