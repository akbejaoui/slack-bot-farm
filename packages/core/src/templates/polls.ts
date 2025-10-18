/**
 * Block Kit templates for Poll Master Bot
 */

import { Block } from '@slack/web-api';
import { headerBlock, sectionBlock, dividerBlock, buttonBlock, multiButtonBlock } from './common';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

/**
 * Create a poll message
 */
export function pollMessage(
  question: string,
  options: PollOption[],
  anonymous: boolean = false,
  pollId: string
): Block[] {
  const blocks: Block[] = [
    headerBlock('📊 Poll'),
    sectionBlock(`*${question}*`),
    dividerBlock(),
  ];

  // Add poll options with vote counts
  options.forEach((option) => {
    const bar = createVoteBar(option.votes, getTotalVotes(options));
    blocks.push(
      sectionBlock(`${option.text}\n${bar} *${option.votes} vote${option.votes !== 1 ? 's' : ''}*`)
    );
  });

  // Add voting buttons
  const buttons = options.map((option) => ({
    text: option.text,
    actionId: `poll_vote_${pollId}_${option.id}`,
    value: option.id,
  }));

  blocks.push(dividerBlock());
  blocks.push(multiButtonBlock(buttons));

  if (anonymous) {
    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: '🔒 Anonymous voting enabled',
        },
      ],
    });
  }

  return blocks;
}

/**
 * Create vote bar visualization
 */
function createVoteBar(votes: number, total: number): string {
  if (total === 0) return '░░░░░░░░░░ 0%';
  
  const percentage = Math.round((votes / total) * 100);
  const filledBars = Math.round((percentage / 100) * 10);
  const emptyBars = 10 - filledBars;
  
  const filled = '█'.repeat(filledBars);
  const empty = '░'.repeat(emptyBars);
  
  return `${filled}${empty} ${percentage}%`;
}

/**
 * Get total votes
 */
function getTotalVotes(options: PollOption[]): number {
  return options.reduce((sum, option) => sum + option.votes, 0);
}

/**
 * Create poll creation modal
 */
export function pollCreationModal(): {
  type: string;
  title: { type: string; text: string };
  submit: { type: string; text: string };
  blocks: Block[];
} {
  return {
    type: 'modal',
    title: {
      type: 'plain_text',
      text: 'Create Poll',
    },
    submit: {
      type: 'plain_text',
      text: 'Create',
    },
    blocks: [
      {
        type: 'input',
        block_id: 'question',
        element: {
          type: 'plain_text_input',
          action_id: 'question_input',
          placeholder: {
            type: 'plain_text',
            text: 'What would you like to ask?',
          },
        },
        label: {
          type: 'plain_text',
          text: 'Question',
        },
      },
      {
        type: 'input',
        block_id: 'options',
        element: {
          type: 'plain_text_input',
          action_id: 'options_input',
          multiline: true,
          placeholder: {
            type: 'plain_text',
            text: 'Enter each option on a new line',
          },
        },
        label: {
          type: 'plain_text',
          text: 'Options (one per line)',
        },
      },
    ],
  };
}

/**
 * Create poll results message
 */
export function pollResultsMessage(question: string, options: PollOption[]): Block[] {
  const blocks: Block[] = [
    headerBlock('📊 Poll Results'),
    sectionBlock(`*${question}*`),
    dividerBlock(),
  ];

  const sortedOptions = [...options].sort((a, b) => b.votes - a.votes);
  const totalVotes = getTotalVotes(options);

  sortedOptions.forEach((option, index) => {
    const bar = createVoteBar(option.votes, totalVotes);
    const medal = index === 0 ? '🥇 ' : index === 1 ? '🥈 ' : index === 2 ? '🥉 ' : '';
    blocks.push(
      sectionBlock(`${medal}${option.text}\n${bar} *${option.votes} vote${option.votes !== 1 ? 's' : ''}*`)
    );
  });

  blocks.push(dividerBlock());
  blocks.push({
    type: 'context',
    elements: [
      {
        type: 'mrkdwn',
        text: `Total votes: *${totalVotes}*`,
      },
    ],
  });

  return blocks;
}

