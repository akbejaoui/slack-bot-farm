/**
 * Poll Master Bot
 * 
 * Features:
 * - Create instant polls with interactive buttons
 * - Anonymous voting option
 * - Real-time vote visualization
 * - Export results
 */

import dotenv from 'dotenv';
import { loadConfig, validateConfig, createSlackApp, startApp } from '@bot-farm/core';
import {
  pollMessage,
  pollCreationModal,
  pollResultsMessage,
  PollOption,
} from '@bot-farm/core';

dotenv.config();

// In-memory poll storage (stateless per restart)
interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  anonymous: boolean;
  votes: Map<string, string>; // userId -> optionId (empty for anonymous)
  messageTs: string;
  channel: string;
}

const polls: Map<string, Poll> = new Map();

function generatePollId(): string {
  return `poll_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

async function main() {
  const config = loadConfig();
  validateConfig(config);

  const app = createSlackApp({ config });

  // Slash command: /poll
  app.command('/poll', async ({ command, ack, client }) => {
    await ack();

    try {
      await client.views.open({
        trigger_id: command.trigger_id,
        view: pollCreationModal(),
      });
    } catch (error) {
      console.error('Error opening poll modal:', error);
    }
  });

  // Modal submission: Create poll
  app.view('modal', async ({ ack, body, view, client }) => {
    await ack();

    const userId = body.user.id;
    const channelId = (body as any).view.private_metadata || (body as any).user.id;
    const values = view.state.values;

    const question = values.question?.question_input?.value || '';
    const optionsText = values.options?.options_input?.value || '';

    // Parse options
    const optionLines = optionsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (optionLines.length < 2) {
      // Should be validated in modal, but just in case
      return;
    }

    const pollId = generatePollId();
    const options: PollOption[] = optionLines.map((text, index) => ({
      id: `option_${index}`,
      text,
      votes: 0,
    }));

    try {
      // Post poll message
      const result = await client.chat.postMessage({
        channel: channelId,
        blocks: pollMessage(question, options, false, pollId),
        text: `Poll: ${question}`,
      });

      // Store poll
      polls.set(pollId, {
        id: pollId,
        question,
        options,
        anonymous: false,
        votes: new Map(),
        messageTs: result.ts!,
        channel: channelId,
      });
    } catch (error) {
      console.error('Error creating poll:', error);
    }
  });

  // Button: Vote on poll
  app.action(/^poll_vote_/, async ({ action, ack, body, client }) => {
    await ack();

    const actionId = (action as any).action_id;
    const match = actionId.match(/^poll_vote_(.+)_(.+)$/);
    
    if (!match) return;

    const [, pollId, optionId] = match;
    const userId = body.user.id;
    const poll = polls.get(pollId);

    if (!poll) {
      return;
    }

    // Check if user already voted
    const previousVote = poll.votes.get(userId);
    
    if (previousVote === optionId) {
      // Unvote
      poll.votes.delete(userId);
      const option = poll.options.find((o) => o.id === previousVote);
      if (option) option.votes--;
    } else {
      // Remove previous vote if exists
      if (previousVote) {
        const prevOption = poll.options.find((o) => o.id === previousVote);
        if (prevOption) prevOption.votes--;
      }
      
      // Add new vote
      poll.votes.set(userId, optionId);
      const option = poll.options.find((o) => o.id === optionId);
      if (option) option.votes++;
    }

    // Update message
    try {
      await client.chat.update({
        channel: poll.channel,
        ts: poll.messageTs,
        blocks: pollMessage(poll.question, poll.options, poll.anonymous, pollId),
        text: `Poll: ${poll.question}`,
      });
    } catch (error) {
      console.error('Error updating poll:', error);
    }
  });

  // Slash command: /poll-results
  app.command('/poll-results', async ({ command, ack, client }) => {
    await ack();

    // Find polls in this channel
    const channelPolls = Array.from(polls.values()).filter(
      (p) => p.channel === command.channel_id
    );

    if (channelPolls.length === 0) {
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: command.user_id,
        text: 'No polls found in this channel.',
      });
      return;
    }

    // Show results for the most recent poll
    const latestPoll = channelPolls[channelPolls.length - 1];

    try {
      await client.chat.postMessage({
        channel: command.channel_id,
        blocks: pollResultsMessage(latestPoll.question, latestPoll.options),
        text: `Poll results: ${latestPoll.question}`,
      });
    } catch (error) {
      console.error('Error posting poll results:', error);
    }
  });

  await startApp(app, config.port);
  console.log('📊 Poll Master Bot is running');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

