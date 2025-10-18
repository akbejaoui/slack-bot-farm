/**
 * Block Kit templates for Standup Bot
 */

import { Block } from '@slack/web-api';
import { headerBlock, sectionBlock, dividerBlock, textInputBlock, buttonBlock } from './common';

/**
 * Create standup prompt modal
 */
export function standupPromptModal(): {
  type: string;
  title: { type: string; text: string };
  submit: { type: string; text: string };
  blocks: Block[];
} {
  return {
    type: 'modal',
    title: {
      type: 'plain_text',
      text: 'Daily Standup',
    },
    submit: {
      type: 'plain_text',
      text: 'Submit',
    },
    blocks: [
      sectionBlock('*Share your standup update:*'),
      textInputBlock('What did you accomplish yesterday?', 'yesterday_input', 'Tasks completed...', true),
      textInputBlock("What are you working on today?", 'today_input', 'Tasks planned...', true),
      textInputBlock('Any blockers?', 'blockers_input', 'None, or describe...', true, true),
    ],
  };
}

/**
 * Create standup reminder message
 */
export function standupReminderMessage(userName?: string): Block[] {
  return [
    headerBlock('⏰ Daily Standup Time'),
    sectionBlock(
      userName
        ? `Hey <@${userName}>! Time for your daily standup update.`
        : 'Time for your daily standup update!'
    ),
    dividerBlock(),
    buttonBlock('Share Update', 'standup_open_modal', 'open', 'primary'),
  ];
}

/**
 * Create standup summary message
 */
export function standupSummaryMessage(updates: Array<{
  userId: string;
  yesterday: string;
  today: string;
  blockers?: string;
}>): Block[] {
  const blocks: Block[] = [
    headerBlock('📊 Daily Standup Summary'),
    sectionBlock(`*${new Date().toLocaleDateString()}* - ${updates.length} team member(s) reported`),
    dividerBlock(),
  ];

  updates.forEach((update) => {
    blocks.push(
      sectionBlock(`*<@${update.userId}>*`),
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Yesterday:*\n${update.yesterday}`,
          },
          {
            type: 'mrkdwn',
            text: `*Today:*\n${update.today}`,
          },
        ],
      }
    );

    if (update.blockers) {
      blocks.push(sectionBlock(`*Blockers:* ${update.blockers}`));
    }

    blocks.push(dividerBlock());
  });

  return blocks;
}

/**
 * Create standup confirmation message
 */
export function standupConfirmationMessage(): Block[] {
  return [
    sectionBlock('✅ Thanks for your standup update! It has been recorded.'),
  ];
}

