# Docker Deployment Guide

Deploy Slack bots using Docker and Docker Compose.

## Quick Start

### 1. Build and run all bots

```bash
cd infrastructure/docker
cp .env.example .env
# Edit .env with your credentials
docker-compose up -d
```

### 2. Check logs

```bash
docker-compose logs -f bot-standup
```

### 3. Stop bots

```bash
docker-compose down
```

## Running Individual Bots

### Build a specific bot

```bash
docker build -f Dockerfile.standup -t slack-bot-standup:latest ../..
```

### Run a specific bot

```bash
docker run -d \
  --name slack-bot-standup \
  -p 3001:3001 \
  --env-file .env \
  slack-bot-standup:latest
```

## Configuration

Each bot requires specific environment variables. See `.env.example` for all options.

### Minimum Configuration

```env
SLACK_BOT_TOKEN=xoxb-your-token
SLACK_SIGNING_SECRET=your-secret
```

### Bot-Specific Variables

Prefix each variable with the bot name:

```env
STANDUP_SLACK_BOT_TOKEN=xoxb-standup-token
CODE_REVIEW_SLACK_BOT_TOKEN=xoxb-review-token
```

## Networking

All bots run on the `bot-farm` network:

```bash
docker network inspect bot-farm
```

Default ports:
- Standup Bot: 3001
- Code Review Bot: 3002
- Poll Master: 3003
- Deploy Helper: 3004
- Cost Guardian: 3005

## Volumes

For persistent data (if needed), add volumes to docker-compose.yml:

```yaml
services:
  bot-standup:
    volumes:
      - standup-data:/app/data
```

## Health Checks

Each container includes a health check:

```bash
docker inspect --format='{{.State.Health.Status}}' slack-bot-standup
```

## Production Deployment

### Use Secrets

Instead of `.env` file, use Docker secrets:

```yaml
services:
  bot-standup:
    secrets:
      - slack_bot_token
      - slack_signing_secret

secrets:
  slack_bot_token:
    external: true
  slack_signing_secret:
    external: true
```

Create secrets:

```bash
echo "xoxb-your-token" | docker secret create slack_bot_token -
```

### Resource Limits

Add resource limits:

```yaml
services:
  bot-standup:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

### Logging

Configure logging driver:

```yaml
services:
  bot-standup:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## Troubleshooting

### Container won't start

Check logs:
```bash
docker logs slack-bot-standup
```

### Connection issues

Verify environment variables:
```bash
docker exec slack-bot-standup env | grep SLACK
```

### Port conflicts

Change port mapping in docker-compose.yml:
```yaml
ports:
  - "4001:3001"  # External:Internal
```

## Updates

### Update a single bot

```bash
docker-compose pull bot-standup
docker-compose up -d bot-standup
```

### Update all bots

```bash
docker-compose pull
docker-compose up -d
```

## Backup

### Export logs

```bash
docker logs slack-bot-standup > standup-logs.txt
```

### Export configuration

```bash
docker inspect slack-bot-standup > standup-config.json
```

## Monitoring

### Using Prometheus

Add Prometheus metrics exporter (if implemented):

```yaml
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
```

### Using CloudWatch

Set CloudWatch log driver:

```yaml
logging:
  driver: awslogs
  options:
    awslogs-group: /slack-bots
    awslogs-region: us-east-1
```

## Security

- Never commit `.env` files
- Use Docker secrets for production
- Run containers as non-root user
- Scan images for vulnerabilities:
  ```bash
  docker scan slack-bot-standup:latest
  ```
- Keep base images updated
- Use read-only root filesystem where possible

## License

MIT

