# Security Policy

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

1. **Do NOT** open a public GitHub issue
2. Email details to: [Your security email]
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will respond within 48 hours and work with you to address the issue.

## Security Best Practices

### For Bot Operators

#### Secrets Management

- ✅ Use environment variables for all secrets
- ✅ Rotate tokens regularly (quarterly minimum)
- ✅ Use AWS Secrets Manager or similar for production
- ✅ Never commit `.env` files
- ❌ Never hardcode tokens in source code
- ❌ Never log secrets or tokens

#### Slack Permissions

Follow the principle of least privilege:

**Required Permissions:**
- `chat:write` - Send messages
- `commands` - Handle slash commands

**Optional (by bot):**
- `users:read` - Read user info (Standup Bot)
- `channels:read` - Read channel info (all bots)

**Avoid:**
- `chat:write:user` - Post as user (not needed)
- Admin scopes (unless absolutely necessary)

#### Network Security

- Use HTTPS for all webhooks
- Verify Slack request signatures
- Implement rate limiting
- Use API Gateway in production
- Enable VPC for sensitive operations

#### Access Control

- Limit bot installation to specific channels
- Use Slack's built-in permissions
- Audit bot access regularly
- Remove unused bots
- Monitor bot activity

### For Developers

#### Code Security

```typescript
// ✅ Good: Verify request signature
app.use(async ({ context, next }) => {
  // Bolt handles signature verification automatically
  await next();
});

// ✅ Good: Sanitize user input
const input = escapeSlackText(userInput);

// ❌ Bad: Trust user input
const query = `SELECT * FROM users WHERE name = '${userInput}'`;
```

#### Dependency Management

- Run `npm audit` regularly
- Update dependencies monthly
- Review dependency changes
- Use Dependabot or similar
- Pin major versions

#### Error Handling

```typescript
// ✅ Good: Don't leak sensitive info
try {
  await deployApp();
} catch (error) {
  console.error('Deployment failed');
  await client.chat.postMessage({
    channel: channelId,
    text: 'Deployment failed. Check logs for details.',
  });
}

// ❌ Bad: Expose internal details
catch (error) {
  await client.chat.postMessage({
    channel: channelId,
    text: `Error: ${error.stack}`, // Leaks stack trace
  });
}
```

## Known Security Considerations

### Stateless Architecture

Bots use in-memory storage and are stateless by design. This means:
- ✅ No persistent data = no data breaches
- ⚠️ Data lost on restart (by design)
- ⚠️ No audit trail (add logging for compliance)

For compliance requirements, consider adding:
- CloudWatch Logs
- S3 audit logs
- Database for sensitive operations

### Rate Limiting

Built-in rate limiting is simple and in-memory:
- Works per-instance
- Doesn't persist across restarts
- Not effective against distributed attacks

For production, consider:
- Redis-based rate limiting
- API Gateway rate limiting
- CloudFlare or similar

### Webhook Security

GitHub/CI/CD webhooks should be secured:

```typescript
// Verify webhook signatures
const signature = req.headers['x-hub-signature-256'];
const payload = req.body;
const secret = process.env.WEBHOOK_SECRET;

const hmac = crypto.createHmac('sha256', secret);
const digest = 'sha256=' + hmac.update(payload).digest('hex');

if (signature !== digest) {
  throw new Error('Invalid signature');
}
```

## Compliance

### GDPR

Bots collect minimal data:
- User IDs (Slack-provided)
- User inputs (ephemeral)
- No personal data stored

For GDPR compliance:
- Add data retention policy
- Provide data export/deletion
- Update privacy policy

### SOC2

For SOC2 compliance:
- Enable audit logging
- Implement access controls
- Document security policies
- Regular security reviews

### HIPAA

⚠️ **These bots are NOT HIPAA-compliant by default.**

For HIPAA:
- Do not process PHI
- Add encryption at rest
- Implement BAA agreements
- Use AWS HIPAA-eligible services

## Security Updates

We release security updates as soon as possible:

- **Critical**: Within 24 hours
- **High**: Within 1 week
- **Medium**: Next release
- **Low**: Scheduled release

Subscribe to releases on GitHub for notifications.

## Security Tools

Recommended tools:

- **npm audit** - Dependency vulnerabilities
- **Snyk** - Continuous monitoring
- **Dependabot** - Automated updates
- **ESLint security plugin** - Code scanning
- **AWS GuardDuty** - Threat detection

## Checklist for Production

Before deploying to production:

- [ ] All secrets in secure storage (Secrets Manager)
- [ ] Slack request signature verification enabled
- [ ] Rate limiting configured
- [ ] Logging enabled (CloudWatch/equivalent)
- [ ] Monitoring and alerts set up
- [ ] Permissions follow least privilege
- [ ] Dependencies audited and updated
- [ ] Infrastructure as code reviewed
- [ ] Backup and disaster recovery plan
- [ ] Incident response plan documented

## Contact

Security questions: [Your security email]

---

Last updated: 2024-10-18

