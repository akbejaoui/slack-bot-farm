/**
 * Block Kit templates for Code Review Assistant Bot
 */

import { Block } from '@slack/web-api';
import { headerBlock, sectionBlock, dividerBlock, buttonBlock, contextBlock } from './common';

export interface PullRequest {
  number: number;
  title: string;
  author: string;
  url: string;
  repository: string;
  requestedReviewers: string[];
  createdAt: string;
}

/**
 * Create PR review reminder message
 */
export function prReviewReminderMessage(prs: PullRequest[]): Block[] {
  const blocks: Block[] = [
    headerBlock('👀 Pull Requests Awaiting Review'),
    sectionBlock(
      prs.length === 1
        ? 'You have 1 pull request waiting for review:'
        : `You have ${prs.length} pull requests waiting for review:`
    ),
    dividerBlock(),
  ];

  prs.forEach((pr) => {
    blocks.push(
      sectionBlock(`*<${pr.url}|#${pr.number}: ${pr.title}>*\n📦 ${pr.repository} • 👤 @${pr.author}`),
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `Opened ${formatTimeAgo(pr.createdAt)}`,
          },
        ],
      },
      dividerBlock()
    );
  });

  return blocks;
}

/**
 * Create PR merged celebration message
 */
export function prMergedCelebrationMessage(pr: PullRequest): Block[] {
  const emojis = ['🎉', '✨', '🚀', '💯', '🎊'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

  return [
    headerBlock(`${randomEmoji} Pull Request Merged!`),
    sectionBlock(`*<${pr.url}|#${pr.number}: ${pr.title}>*`),
    sectionBlock(`Great work @${pr.author}! 🙌`),
    dividerBlock(),
    contextBlock([
      `📦 ${pr.repository}`,
      `Merged ${formatTimeAgo(pr.createdAt)} after being opened`,
    ]),
  ];
}

/**
 * Create PR review metrics summary
 */
export function prReviewMetricsMessage(metrics: {
  totalPRs: number;
  averageReviewTime: string;
  topReviewer: string;
  topContributor: string;
}): Block[] {
  return [
    headerBlock('📈 Code Review Metrics'),
    sectionBlock(`Here's a summary of this week's code review activity:`),
    dividerBlock(),
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Total PRs:*\n${metrics.totalPRs}`,
        },
        {
          type: 'mrkdwn',
          text: `*Avg Review Time:*\n${metrics.averageReviewTime}`,
        },
        {
          type: 'mrkdwn',
          text: `*Top Reviewer:*\n@${metrics.topReviewer} 🏆`,
        },
        {
          type: 'mrkdwn',
          text: `*Top Contributor:*\n@${metrics.topContributor} 💪`,
        },
      ],
    },
  ];
}

/**
 * Format time ago helper
 */
function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  }
}

