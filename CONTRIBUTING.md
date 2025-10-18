# Contributing to Slack Bot Farm

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## Getting Started

### Prerequisites

- Node.js 18+
- Git
- Slack workspace (for testing)
- Basic TypeScript knowledge

### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/yourusername/slack-bot-farm.git
   cd slack-bot-farm
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Build packages:
   ```bash
   npm run build
   ```

### Project Structure

- `packages/core/` - Shared utilities and templates
- `packages/bot-*/` - Individual bot implementations
- `infrastructure/` - Deployment configurations

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

Use prefixes:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation
- `refactor/` - Code refactoring

### 2. Make Changes

- Follow existing code style
- Add tests for new functionality
- Update documentation as needed
- Keep commits focused and atomic

### 3. Test Your Changes

```bash
# Build
npm run build

# Lint
npm run lint

# Test
npm test

# Test locally with a bot
cd packages/bot-standup
npm run dev
```

### 4. Commit Your Changes

Follow conventional commit format:

```bash
git commit -m "feat(standup): add reminder customization"
git commit -m "fix(poll): resolve vote count bug"
git commit -m "docs(readme): update installation steps"
```

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Coding Standards

### TypeScript

- Use explicit types where beneficial
- Avoid `any` - use `unknown` or specific types
- Enable strict mode
- Document complex functions with JSDoc

### Code Style

- Use Prettier for formatting (runs automatically)
- Follow ESLint rules
- 100 character line limit
- Use meaningful variable names

### Example

```typescript
/**
 * Send a standup reminder to a channel
 * 
 * @param channelId - Slack channel ID
 * @param userName - Optional user to mention
 * @returns Message timestamp
 */
async function sendStandupReminder(
  channelId: string,
  userName?: string
): Promise<string> {
  const blocks = standupReminderMessage(userName);
  
  const result = await client.chat.postMessage({
    channel: channelId,
    blocks,
    text: 'Standup reminder',
  });
  
  return result.ts!;
}
```

## Adding a New Bot

1. Create bot package:
   ```bash
   mkdir packages/bot-yourbot
   cd packages/bot-yourbot
   ```

2. Copy structure from existing bot:
   ```bash
   cp -r ../bot-standup/package.json .
   cp -r ../bot-standup/tsconfig.json .
   ```

3. Create `src/index.ts` with bot logic

4. Add templates to `packages/core/src/templates/yourbot.ts`

5. Update workspace package.json

6. Add README.md with:
   - Features
   - Configuration
   - Usage examples
   - Deployment instructions

## Testing

### Unit Tests

Create tests in `*.test.ts` files:

```typescript
import { formatTimestamp } from './utils';

describe('formatTimestamp', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-01-01T12:00:00Z');
    expect(formatTimestamp(date)).toBe('2024-01-01T12:00:00.000Z');
  });
});
```

### Integration Tests

Test with Slack API mocks or use a test workspace.

## Documentation

Update documentation when you:
- Add new features
- Change configuration options
- Modify APIs or interfaces
- Fix bugs that affect usage

### Documentation Locations

- Main README - Project overview
- Bot READMEs - Bot-specific docs
- Code comments - Complex logic
- CONTRIBUTING.md - Development process

## Pull Request Process

1. **Update CHANGELOG** (if applicable)
2. **Add tests** for new functionality
3. **Update docs** as needed
4. **Ensure CI passes** (linting, tests, builds)
5. **Request review** from maintainers
6. **Address feedback** promptly

### PR Title Format

```
feat(standup): add custom reminder times
fix(poll): resolve vote persistence issue
docs: update deployment guide
```

### PR Description Template

```markdown
## Description
Brief description of changes

## Motivation
Why is this change needed?

## Changes
- Change 1
- Change 2

## Testing
How was this tested?

## Screenshots (if applicable)
[Add screenshots]

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Lint passes
- [ ] Build succeeds
```

## Security

### Reporting Vulnerabilities

**Do not** open public issues for security vulnerabilities.

Email security concerns to: [security@yourdomain.com]

### Security Best Practices

- Never commit secrets or tokens
- Use environment variables
- Validate all user inputs
- Follow least privilege principle
- Keep dependencies updated

## Questions?

- Open a Discussion on GitHub
- Check existing Issues
- Review documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🎉

