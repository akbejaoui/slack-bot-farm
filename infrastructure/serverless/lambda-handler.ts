/**
 * AWS Lambda handler wrapper for Slack bots
 * 
 * This provides a Lambda-compatible handler that wraps the Slack Bolt app.
 * Usage: Import your bot's app instance and export it wrapped with this handler.
 */

import { App, AwsLambdaReceiver } from '@slack/bolt';
import { loadConfig } from '@bot-farm/core';

/**
 * Create Lambda-compatible handler for a Slack bot
 */
export function createLambdaHandler(
  botApp: App
): (event: any, context: any, callback: any) => Promise<void> {
  const config = loadConfig();

  const awsLambdaReceiver = new AwsLambdaReceiver({
    signingSecret: config.slackSigningSecret,
  });

  return async (event, context, callback) => {
    const handler = await awsLambdaReceiver.start();
    return handler(event, context, callback);
  };
}

