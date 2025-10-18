/**
 * Deploy Helper Bot
 * 
 * Features:
 * - Trigger deployments via slash commands
 * - Monitor deployment status from CI/CD webhooks
 * - Deployment approval workflows
 * - Rollback commands with confirmations
 */

import dotenv from 'dotenv';
import { loadConfig, validateConfig, createSlackApp, startApp } from '@bot-farm/core';
import {
  deploymentTriggerMessage,
  deploymentStatusMessage,
  deploymentApprovalMessage,
  rollbackConfirmationMessage,
  Deployment,
  DeploymentStatus,
} from '@bot-farm/core';

dotenv.config();

// In-memory deployment tracking (stateless per restart)
const deployments: Map<string, Deployment> = new Map();

function generateDeploymentId(): string {
  return `deploy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

async function main() {
  const config = loadConfig();
  validateConfig(config);

  const app = createSlackApp({ config });

  const DEPLOY_CHANNEL = process.env.DEPLOY_CHANNEL || 'deployments';
  const APPROVAL_REQUIRED = process.env.APPROVAL_REQUIRED === 'true';
  const ALLOWED_ENVIRONMENTS = (process.env.ALLOWED_ENVIRONMENTS || 'staging,production').split(',');

  // Slash command: /deploy
  app.command('/deploy', async ({ command, ack, client, respond }) => {
    await ack();

    // Parse command: /deploy <environment> <branch>
    const args = command.text.trim().split(/\s+/);
    
    if (args.length < 2) {
      await respond({
        text: `Usage: \`/deploy <environment> <branch>\`\nEnvironments: ${ALLOWED_ENVIRONMENTS.join(', ')}`,
        response_type: 'ephemeral',
      });
      return;
    }

    const [environment, branch] = args;

    if (!ALLOWED_ENVIRONMENTS.includes(environment)) {
      await respond({
        text: `❌ Invalid environment. Allowed: ${ALLOWED_ENVIRONMENTS.join(', ')}`,
        response_type: 'ephemeral',
      });
      return;
    }

    const deploymentId = generateDeploymentId();
    const deployment: Deployment = {
      id: deploymentId,
      environment,
      branch,
      commit: 'latest', // Would be fetched from Git in real implementation
      author: command.user_name,
      status: 'pending',
      startedAt: new Date().toISOString(),
    };

    deployments.set(deploymentId, deployment);

    // Check if approval is required for production
    if (APPROVAL_REQUIRED && environment === 'production') {
      try {
        await client.chat.postMessage({
          channel: DEPLOY_CHANNEL,
          blocks: deploymentApprovalMessage(deployment),
          text: `Deployment approval required: ${environment}`,
        });

        await respond({
          text: `✅ Deployment request submitted. Waiting for approval...`,
          response_type: 'ephemeral',
        });
      } catch (error) {
        console.error('Error requesting approval:', error);
      }
    } else {
      // Trigger deployment immediately
      deployment.status = 'in_progress';
      
      try {
        await client.chat.postMessage({
          channel: DEPLOY_CHANNEL,
          blocks: deploymentTriggerMessage(deployment),
          text: `Deployment triggered: ${environment}`,
        });

        // Simulate deployment (in real implementation, trigger CI/CD pipeline)
        setTimeout(async () => {
          deployment.status = 'success';
          deployment.completedAt = new Date().toISOString();

          await client.chat.postMessage({
            channel: DEPLOY_CHANNEL,
            blocks: deploymentStatusMessage(deployment),
            text: `Deployment completed: ${environment}`,
          });
        }, 5000);

        await respond({
          text: `🚀 Deployment started to ${environment}`,
          response_type: 'ephemeral',
        });
      } catch (error) {
        console.error('Error triggering deployment:', error);
      }
    }
  });

  // Button: Approve deployment
  app.action(/^deploy_approve_/, async ({ action, ack, body, client }) => {
    await ack();

    const deploymentId = (action as any).value;
    const deployment = deployments.get(deploymentId);

    if (!deployment) {
      return;
    }

    deployment.status = 'in_progress';

    try {
      await client.chat.update({
        channel: (body as any).channel.id,
        ts: (body as any).message.ts,
        blocks: deploymentStatusMessage(deployment),
        text: `Deployment approved and started: ${deployment.environment}`,
      });

      // Simulate deployment
      setTimeout(async () => {
        deployment.status = 'success';
        deployment.completedAt = new Date().toISOString();

        await client.chat.postMessage({
          channel: DEPLOY_CHANNEL,
          blocks: deploymentStatusMessage(deployment),
          text: `Deployment completed: ${deployment.environment}`,
        });
      }, 5000);
    } catch (error) {
      console.error('Error approving deployment:', error);
    }
  });

  // Button: Reject deployment
  app.action(/^deploy_reject_/, async ({ action, ack, body, client }) => {
    await ack();

    const deploymentId = (action as any).value;
    const deployment = deployments.get(deploymentId);

    if (!deployment) {
      return;
    }

    deployment.status = 'cancelled';

    try {
      await client.chat.update({
        channel: (body as any).channel.id,
        ts: (body as any).message.ts,
        blocks: deploymentStatusMessage(deployment),
        text: `Deployment rejected: ${deployment.environment}`,
      });
    } catch (error) {
      console.error('Error rejecting deployment:', error);
    }
  });

  // Slash command: /rollback
  app.command('/rollback', async ({ command, ack, client, respond }) => {
    await ack();

    const args = command.text.trim().split(/\s+/);
    
    if (args.length < 2) {
      await respond({
        text: 'Usage: `/rollback <environment> <version>`',
        response_type: 'ephemeral',
      });
      return;
    }

    const [environment, toVersion] = args;

    if (!ALLOWED_ENVIRONMENTS.includes(environment)) {
      await respond({
        text: `❌ Invalid environment. Allowed: ${ALLOWED_ENVIRONMENTS.join(', ')}`,
        response_type: 'ephemeral',
      });
      return;
    }

    try {
      await client.chat.postMessage({
        channel: DEPLOY_CHANNEL,
        blocks: rollbackConfirmationMessage(environment, 'current', toVersion),
        text: `Rollback confirmation required: ${environment}`,
      });

      await respond({
        text: '⚠️  Rollback confirmation posted to deployment channel',
        response_type: 'ephemeral',
      });
    } catch (error) {
      console.error('Error requesting rollback:', error);
    }
  });

  // Button: Confirm rollback
  app.action('rollback_confirm', async ({ action, ack, body, client }) => {
    await ack();

    const [environment, version] = ((action as any).value || '').split(':');

    try {
      await client.chat.update({
        channel: (body as any).channel.id,
        ts: (body as any).message.ts,
        text: `✅ Rollback confirmed for ${environment} to version ${version}. Initiating...`,
        blocks: [],
      });

      // In real implementation, trigger rollback process
      setTimeout(async () => {
        await client.chat.postMessage({
          channel: DEPLOY_CHANNEL,
          text: `✅ Rollback completed successfully for ${environment} to version ${version}`,
        });
      }, 3000);
    } catch (error) {
      console.error('Error confirming rollback:', error);
    }
  });

  // Button: Cancel rollback
  app.action('rollback_cancel', async ({ ack, body, client }) => {
    await ack();

    try {
      await client.chat.update({
        channel: (body as any).channel.id,
        ts: (body as any).message.ts,
        text: '❌ Rollback cancelled',
        blocks: [],
      });
    } catch (error) {
      console.error('Error cancelling rollback:', error);
    }
  });

  // Webhook endpoint for CI/CD status updates
  // In a real implementation, this would accept webhooks from GitHub Actions, CircleCI, etc.
  // POST /webhook with { deploymentId, status, url }

  await startApp(app, config.port);
  console.log('🚀 Deploy Helper Bot is running');
  console.log(`📢 Deploy channel: #${DEPLOY_CHANNEL}`);
  console.log(`🔐 Approval required: ${APPROVAL_REQUIRED}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

