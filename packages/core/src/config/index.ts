/**
 * Configuration management for Slack bots
 * 
 * Loads and validates environment variables required for bot operation.
 * All secrets should be provided via environment variables.
 */

export interface BotConfig {
  slackBotToken: string;
  slackSigningSecret: string;
  slackAppToken?: string;
  port: number;
  environment: 'development' | 'production';
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

/**
 * Load configuration from environment variables
 * 
 * @throws {Error} If required environment variables are missing
 */
export function loadConfig(): BotConfig {
  const slackBotToken = process.env.SLACK_BOT_TOKEN;
  const slackSigningSecret = process.env.SLACK_SIGNING_SECRET;

  if (!slackBotToken) {
    throw new Error('SLACK_BOT_TOKEN environment variable is required');
  }

  if (!slackSigningSecret) {
    throw new Error('SLACK_SIGNING_SECRET environment variable is required');
  }

  return {
    slackBotToken,
    slackSigningSecret,
    slackAppToken: process.env.SLACK_APP_TOKEN,
    port: parseInt(process.env.PORT || '3000', 10),
    environment: (process.env.NODE_ENV as 'development' | 'production') || 'development',
    logLevel: (process.env.LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error') || 'info',
  };
}

/**
 * Validate that required configuration is present
 */
export function validateConfig(config: BotConfig): void {
  if (!config.slackBotToken.startsWith('xoxb-')) {
    throw new Error('SLACK_BOT_TOKEN must start with "xoxb-"');
  }

  if (config.port < 1 || config.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }
}

