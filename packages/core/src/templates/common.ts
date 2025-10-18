/**
 * Common reusable Block Kit components
 */

import { Block, KnownBlock } from '@slack/web-api';

/**
 * Create a header block
 */
export function headerBlock(text: string): Block {
  return {
    type: 'header',
    text: {
      type: 'plain_text',
      text,
      emoji: true,
    },
  };
}

/**
 * Create a section block with text
 */
export function sectionBlock(text: string, markdown: boolean = true): Block {
  return {
    type: 'section',
    text: {
      type: markdown ? 'mrkdwn' : 'plain_text',
      text,
    },
  };
}

/**
 * Create a divider block
 */
export function dividerBlock(): Block {
  return {
    type: 'divider',
  };
}

/**
 * Create a context block with multiple text elements
 */
export function contextBlock(elements: string[]): Block {
  return {
    type: 'context',
    elements: elements.map((text) => ({
      type: 'mrkdwn',
      text,
    })),
  };
}

/**
 * Create a button action block
 */
export function buttonBlock(text: string, actionId: string, value?: string, style?: 'primary' | 'danger'): Block {
  return {
    type: 'actions',
    elements: [
      {
        type: 'button',
        text: {
          type: 'plain_text',
          text,
          emoji: true,
        },
        action_id: actionId,
        value: value || actionId,
        style,
      },
    ],
  };
}

/**
 * Create multiple buttons in an actions block
 */
export function multiButtonBlock(buttons: Array<{ text: string; actionId: string; value?: string; style?: 'primary' | 'danger' }>): Block {
  return {
    type: 'actions',
    elements: buttons.map((btn) => ({
      type: 'button',
      text: {
        type: 'plain_text',
        text: btn.text,
        emoji: true,
      },
      action_id: btn.actionId,
      value: btn.value || btn.actionId,
      style: btn.style,
    })),
  };
}

/**
 * Create an image block
 */
export function imageBlock(imageUrl: string, altText: string, title?: string): Block {
  const block: any = {
    type: 'image',
    image_url: imageUrl,
    alt_text: altText,
  };
  
  if (title) {
    block.title = {
      type: 'plain_text',
      text: title,
      emoji: true,
    };
  }
  
  return block;
}

/**
 * Create a fields section (two-column layout)
 */
export function fieldsBlock(fields: Array<{ title: string; value: string }>): Block {
  return {
    type: 'section',
    fields: fields.map((field) => ({
      type: 'mrkdwn',
      text: `*${field.title}*\n${field.value}`,
    })),
  };
}

/**
 * Create an input block with text input
 */
export function textInputBlock(
  label: string,
  actionId: string,
  placeholder?: string,
  multiline: boolean = false,
  optional: boolean = false
): Block {
  return {
    type: 'input',
    block_id: actionId,
    optional,
    element: {
      type: 'plain_text_input',
      action_id: actionId,
      multiline,
      placeholder: placeholder
        ? {
            type: 'plain_text',
            text: placeholder,
          }
        : undefined,
    },
    label: {
      type: 'plain_text',
      text: label,
      emoji: true,
    },
  };
}

