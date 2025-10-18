/**
 * Standup Bot - Daily Standup Automation
 * 
 * Features:
 * - Scheduled daily standup prompts
 * - Collect standup updates via modal
 * - Generate threaded summaries
 * - Integrate with Jira/Linear (optional)
 */

import dotenv from 'dotenv';
import cron from 'node-cron';
import { loadConfig, validateConfig, createSlackApp, startApp } from '@bot-farm/core';
import {
  standupReminderMessage,
  standupPromptModal,
  standupConfirmationMessage,
  standupSummaryMessage,
} from '@bot-farm/core';

dotenv.config();

// In-memory storage for standup updates (stateless per restart)
interface StandupUpdate {
  userId: string;
  yesterday: string;
  today: string;
  blockers?: string;
  timestamp: string;
}

const todaysUpdates: Map<string, StandupUpdate> = new Map();

async function main() {
  const config = loadConfig();
  validateConfig(config);

  const app = createSlackApp({ config });

  // Configuration
  const STANDUP_CHANNEL = process.env.STANDUP_CHANNEL || 'general';
  const STANDUP_TIME = process.env.STANDUP_TIME || '0 9 * * 1-5'; // 9 AM Mon-Fri
  const SUMMARY_TIME = process.env.SUMMARY_TIME || '0 17 * * 1-5'; // 5 PM Mon-Fri

  // Slash command: /standup
  app.command('/standup', async ({ command, ack, client }) => {
    await ack();

    try {
      await client.views.open({
        trigger_id: command.trigger_id,
        view: standupPromptModal(),
      });
    } catch (error) {
      console.error('Error opening standup modal:', error);
    }
  });

  // Button: Open standup modal
  app.action('standup_open_modal', async ({ body, ack, client }) => {
    await ack();

    try {
      await client.views.open({
        trigger_id: (body as any).trigger_id,
        view: standupPromptModal(),
      });
    } catch (error) {
      console.error('Error opening standup modal:', error);
    }
  });

  // Modal submission: Standup update
  app.view('modal', async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const values = view.state.values;

    const yesterday = values.yesterday_input?.yesterday_input?.value || '';
    const today = values.today_input?.today_input?.value || '';
    const blockers = values.blockers_input?.blockers_input?.value || '';

    // Store the update
    todaysUpdates.set(userId, {
      userId,
      yesterday,
      today,
      blockers,
      timestamp: new Date().toISOString(),
    });

    // Send confirmation to user
    try {
      await client.chat.postEphemeral({
        channel: STANDUP_CHANNEL,
        user: userId,
        blocks: standupConfirmationMessage(),
      });
    } catch (error) {
      console.error('Error sending confirmation:', error);
    }
  });

  // Scheduled: Send standup reminders
  cron.schedule(STANDUP_TIME, async () => {
    console.log('Sending standup reminders...');
    
    try {
      await app.client.chat.postMessage({
        channel: STANDUP_CHANNEL,
        blocks: standupReminderMessage(),
        text: 'Daily standup reminder',
      });
      
      // Clear previous updates at start of day
      todaysUpdates.clear();
    } catch (error) {
      console.error('Error sending standup reminder:', error);
    }
  });

  // Scheduled: Generate standup summary
  cron.schedule(SUMMARY_TIME, async () => {
    console.log('Generating standup summary...');
    
    if (todaysUpdates.size === 0) {
      console.log('No standup updates to summarize');
      return;
    }

    try {
      const updates = Array.from(todaysUpdates.values());
      
      await app.client.chat.postMessage({
        channel: STANDUP_CHANNEL,
        blocks: standupSummaryMessage(updates),
        text: `Daily standup summary - ${updates.length} updates`,
      });
    } catch (error) {
      console.error('Error sending standup summary:', error);
    }
  });

  await startApp(app, config.port);
  console.log('🎯 Standup Bot is running');
  console.log(`📅 Reminders scheduled: ${STANDUP_TIME}`);
  console.log(`📊 Summaries scheduled: ${SUMMARY_TIME}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

