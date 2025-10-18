/**
 * Block Kit templates for Deploy Helper Bot
 */

import { Block } from '@slack/web-api';
import { headerBlock, sectionBlock, dividerBlock, buttonBlock, multiButtonBlock, contextBlock } from './common';

export type DeploymentStatus = 'pending' | 'in_progress' | 'success' | 'failed' | 'cancelled';

export interface Deployment {
  id: string;
  environment: string;
  branch: string;
  commit: string;
  author: string;
  status: DeploymentStatus;
  startedAt?: string;
  completedAt?: string;
  url?: string;
}

/**
 * Get status emoji
 */
function getStatusEmoji(status: DeploymentStatus): string {
  const emojiMap: Record<DeploymentStatus, string> = {
    pending: '⏳',
    in_progress: '🔄',
    success: '✅',
    failed: '❌',
    cancelled: '🚫',
  };
  return emojiMap[status];
}

/**
 * Get status color for attachment
 */
function getStatusColor(status: DeploymentStatus): string {
  const colorMap: Record<DeploymentStatus, string> = {
    pending: '#FFA500',
    in_progress: '#0066CC',
    success: '#28A745',
    failed: '#DC3545',
    cancelled: '#6C757D',
  };
  return colorMap[status];
}

/**
 * Create deployment trigger confirmation
 */
export function deploymentTriggerMessage(deployment: Deployment): Block[] {
  return [
    headerBlock('🚀 Deployment Triggered'),
    sectionBlock(
      `*Environment:* ${deployment.environment}\n*Branch:* \`${deployment.branch}\`\n*Commit:* \`${deployment.commit.substring(0, 7)}\`\n*Triggered by:* @${deployment.author}`
    ),
    dividerBlock(),
    contextBlock(['Deployment is queued and will start shortly...']),
  ];
}

/**
 * Create deployment status update message
 */
export function deploymentStatusMessage(deployment: Deployment): Block[] {
  const statusEmoji = getStatusEmoji(deployment.status);
  const statusText = deployment.status.replace('_', ' ').toUpperCase();

  const blocks: Block[] = [
    headerBlock(`${statusEmoji} Deployment ${statusText}`),
    sectionBlock(
      `*Environment:* ${deployment.environment}\n*Branch:* \`${deployment.branch}\`\n*Commit:* \`${deployment.commit.substring(0, 7)}\``
    ),
  ];

  if (deployment.url) {
    blocks.push(buttonBlock('View Deployment', 'view_deployment', deployment.url));
  }

  const contextElements: string[] = [`Triggered by @${deployment.author}`];
  
  if (deployment.startedAt) {
    contextElements.push(`Started: ${new Date(deployment.startedAt).toLocaleString()}`);
  }
  
  if (deployment.completedAt) {
    const duration = calculateDuration(deployment.startedAt!, deployment.completedAt);
    contextElements.push(`Duration: ${duration}`);
  }

  blocks.push(dividerBlock());
  blocks.push(contextBlock(contextElements));

  return blocks;
}

/**
 * Create deployment approval request
 */
export function deploymentApprovalMessage(deployment: Deployment): Block[] {
  return [
    headerBlock('🔐 Deployment Approval Required'),
    sectionBlock(
      `*Environment:* ${deployment.environment}\n*Branch:* \`${deployment.branch}\`\n*Commit:* \`${deployment.commit.substring(0, 7)}\`\n*Author:* @${deployment.author}`
    ),
    dividerBlock(),
    sectionBlock('This deployment requires approval before proceeding.'),
    multiButtonBlock([
      {
        text: 'Approve',
        actionId: `deploy_approve_${deployment.id}`,
        value: deployment.id,
        style: 'primary',
      },
      {
        text: 'Reject',
        actionId: `deploy_reject_${deployment.id}`,
        value: deployment.id,
        style: 'danger',
      },
    ]),
  ];
}

/**
 * Create rollback confirmation message
 */
export function rollbackConfirmationMessage(environment: string, fromVersion: string, toVersion: string): Block[] {
  return [
    headerBlock('⚠️ Confirm Rollback'),
    sectionBlock(
      `*Environment:* ${environment}\n*Current Version:* \`${fromVersion}\`\n*Rollback To:* \`${toVersion}\``
    ),
    dividerBlock(),
    sectionBlock('Are you sure you want to rollback? This action cannot be undone.'),
    multiButtonBlock([
      {
        text: 'Confirm Rollback',
        actionId: 'rollback_confirm',
        value: `${environment}:${toVersion}`,
        style: 'danger',
      },
      {
        text: 'Cancel',
        actionId: 'rollback_cancel',
        value: 'cancel',
      },
    ]),
  ];
}

/**
 * Calculate duration between two timestamps
 */
function calculateDuration(startTime: string, endTime: string): string {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const durationMs = end - start;
  
  const minutes = Math.floor(durationMs / (1000 * 60));
  const seconds = Math.floor((durationMs % (1000 * 60)) / 1000);
  
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

