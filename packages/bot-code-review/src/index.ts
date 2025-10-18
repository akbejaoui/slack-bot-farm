/**
 * Code Review Assistant Bot
 * 
 * Features:
 * - Remind reviewers of pending PRs
 * - Celebrate merged PRs
 */

import dotenv from 'dotenv';
import cron from 'node-cron';
import { Octokit } from '@octokit/rest';
import { loadConfig, validateConfig, createSlackApp, startApp } from '@bot-farm/core';
import {
  prReviewReminderMessage,
  prMergedCelebrationMessage,
  PullRequest,
} from '@bot-farm/core';

dotenv.config();

async function main() {
  const config = loadConfig();
  validateConfig(config);

  const app = createSlackApp({ config });

  // GitHub configuration
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const GITHUB_ORG = process.env.GITHUB_ORG || '';
  const GITHUB_REPOS = process.env.GITHUB_REPOS?.split(',') || [];
  const REVIEW_CHANNEL = process.env.REVIEW_CHANNEL || 'engineering';
  const REMINDER_SCHEDULE = process.env.REMINDER_SCHEDULE || '0 10,15 * * 1-5'; // 10 AM & 3 PM

  if (!GITHUB_TOKEN) {
    console.warn('⚠️  GITHUB_TOKEN not set - GitHub features will be limited');
  }

  const octokit = GITHUB_TOKEN
    ? new Octokit({ auth: GITHUB_TOKEN })
    : null;

  // Helper: Get user's GitHub username mapping (would need to be configured)
  function getGitHubToSlackMapping(): Record<string, string> {
    const mapping = process.env.GITHUB_SLACK_MAPPING || '{}';
    return JSON.parse(mapping);
  }

  // Fetch pending PRs for a user
  async function fetchPendingPRsForUser(githubUsername: string): Promise<PullRequest[]> {
    if (!octokit) return [];

    const prs: PullRequest[] = [];

    for (const repo of GITHUB_REPOS) {
      try {
        const [owner, repoName] = repo.trim().split('/');
        const { data } = await octokit.pulls.list({
          owner: owner || GITHUB_ORG,
          repo: repoName,
          state: 'open',
        });

        // Filter PRs where the user is a requested reviewer
        for (const pr of data) {
          const isReviewer = pr.requested_reviewers?.some(
            (reviewer: any) => reviewer.login === githubUsername
          );

          if (isReviewer) {
            prs.push({
              number: pr.number,
              title: pr.title,
              author: pr.user?.login || 'unknown',
              url: pr.html_url,
              repository: `${owner}/${repoName}`,
              requestedReviewers: pr.requested_reviewers?.map((r: any) => r.login) || [],
              createdAt: pr.created_at,
            });
          }
        }
      } catch (error) {
        console.error(`Error fetching PRs from ${repo}:`, error);
      }
    }

    return prs;
  }

  // Fetch recently merged PRs
  async function fetchRecentlyMergedPRs(): Promise<PullRequest[]> {
    if (!octokit) return [];

    const prs: PullRequest[] = [];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    for (const repo of GITHUB_REPOS) {
      try {
        const [owner, repoName] = repo.trim().split('/');
        const { data } = await octokit.pulls.list({
          owner: owner || GITHUB_ORG,
          repo: repoName,
          state: 'closed',
          sort: 'updated',
          direction: 'desc',
          per_page: 10,
        });

        // Filter merged PRs from last 24 hours
        for (const pr of data) {
          if (pr.merged_at && new Date(pr.merged_at) > yesterday) {
            prs.push({
              number: pr.number,
              title: pr.title,
              author: pr.user?.login || 'unknown',
              url: pr.html_url,
              repository: `${owner}/${repoName}`,
              requestedReviewers: [],
              createdAt: pr.created_at,
            });
          }
        }
      } catch (error) {
        console.error(`Error fetching merged PRs from ${repo}:`, error);
      }
    }

    return prs;
  }

  // Slash command: /review-status
  app.command('/review-status', async ({ command, ack, client }) => {
    await ack();

    const userId = command.user_id;
    const mapping = getGitHubToSlackMapping();
    const githubUsername = Object.keys(mapping).find((gh) => mapping[gh] === userId);

    if (!githubUsername) {
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: userId,
        text: '⚠️ Your GitHub username is not mapped. Please contact an administrator.',
      });
      return;
    }

    try {
      const pendingPRs = await fetchPendingPRsForUser(githubUsername);

      if (pendingPRs.length === 0) {
        await client.chat.postEphemeral({
          channel: command.channel_id,
          user: userId,
          text: '✅ You have no pending PR reviews!',
        });
      } else {
        await client.chat.postEphemeral({
          channel: command.channel_id,
          user: userId,
          blocks: prReviewReminderMessage(pendingPRs),
          text: `You have ${pendingPRs.length} pending PR review(s)`,
        });
      }
    } catch (error) {
      console.error('Error fetching review status:', error);
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: userId,
        text: '❌ Error fetching your review status. Please try again later.',
      });
    }
  });

  // Scheduled: Send PR review reminders
  if (octokit) {
    cron.schedule(REMINDER_SCHEDULE, async () => {
      console.log('Checking for pending PR reviews...');

      const mapping = getGitHubToSlackMapping();

      for (const [githubUsername, slackUserId] of Object.entries(mapping)) {
        try {
          const pendingPRs = await fetchPendingPRsForUser(githubUsername);

          if (pendingPRs.length > 0) {
            await app.client.chat.postMessage({
              channel: slackUserId,
              blocks: prReviewReminderMessage(pendingPRs),
              text: `You have ${pendingPRs.length} pending PR review(s)`,
            });
          }
        } catch (error) {
          console.error(`Error sending reminder to ${githubUsername}:`, error);
        }
      }
    });
  }

  // Scheduled: Celebrate merged PRs
  if (octokit) {
    cron.schedule('0 */2 * * *', async () => {
      console.log('Checking for recently merged PRs...');

      try {
        const mergedPRs = await fetchRecentlyMergedPRs();

        for (const pr of mergedPRs) {
          await app.client.chat.postMessage({
            channel: REVIEW_CHANNEL,
            blocks: prMergedCelebrationMessage(pr),
            text: `PR #${pr.number} merged: ${pr.title}`,
          });
        }
      } catch (error) {
        console.error('Error celebrating merged PRs:', error);
      }
    });
  }

  await startApp(app, config.port);
  console.log('👀 Code Review Assistant Bot is running');
  console.log(`📅 Review reminders scheduled: ${REMINDER_SCHEDULE}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

