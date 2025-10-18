/**
 * Slack Block Kit template registry and builder helpers
 * 
 * Provides reusable Block Kit templates for all bots.
 * Templates are organized by category (common, standup, polls, etc.)
 */

export * from './common';
export * from './standup';
export * from './polls';
export * from './code-review';
export * from './deploy';
export * from './cost';

import { Block, KnownBlock } from '@slack/web-api';

/**
 * Template builder helper
 */
export class BlockBuilder {
  private blocks: (Block | KnownBlock)[] = [];

  add(block: Block | KnownBlock): BlockBuilder {
    this.blocks.push(block);
    return this;
  }

  addMultiple(blocks: (Block | KnownBlock)[]): BlockBuilder {
    this.blocks.push(...blocks);
    return this;
  }

  build(): (Block | KnownBlock)[] {
    return this.blocks;
  }
}

