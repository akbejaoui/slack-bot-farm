/**
 * Slack client wrapper using Bolt framework
 * 
 * Provides a configured Slack App instance with standard middleware
 * and helper methods for common operations.
 */

import { App, LogLevel } from '@slack/bolt';
import { BotConfig } from '../config';
import { errorMiddleware, loggingMiddleware } from '../middleware';

export interface BotAppOptions {
  config: BotConfig;
  socketMode?: boolean;
}

/**
 * Create a configured Slack App instance
 * 
 * @param options - Bot configuration and options
 * @returns Configured Slack App instance
 */
export function createSlackApp(options: BotAppOptions): App {
  const { config, socketMode = false } = options;

  const logLevelMap: Record<string, LogLevel> = {
    debug: LogLevel.DEBUG,
    info: LogLevel.INFO,
    warn: LogLevel.WARN,
    error: LogLevel.ERROR,
  };

  const app = new App({
    token: config.slackBotToken,
    signingSecret: config.slackSigningSecret,
    socketMode,
    appToken: socketMode ? config.slackAppToken : undefined,
    logLevel: logLevelMap[config.logLevel] || LogLevel.INFO,
  });

  // Apply global middleware
  app.use(loggingMiddleware);
  app.use(errorMiddleware);

  return app;
}

/**
 * Start the Slack app server
 * 
 * @param app - Slack App instance
 * @param port - Port to listen on
 */
export async function startApp(app: App, port: number): Promise<void> {
  await app.start(port);
  console.log(`⚡️ Bot is running on port ${port}`);
}

