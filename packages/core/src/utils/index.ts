/**
 * Utility functions for Slack bots
 */

/**
 * Format a timestamp for display
 */
export function formatTimestamp(date: Date = new Date()): string {
  return date.toISOString();
}

/**
 * Escape special characters in Slack messages
 */
export function escapeSlackText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Create a Slack user mention
 */
export function mentionUser(userId: string): string {
  return `<@${userId}>`;
}

/**
 * Create a Slack channel mention
 */
export function mentionChannel(channelId: string): string {
  return `<#${channelId}>`;
}

/**
 * Parse a Slack user mention to extract user ID
 */
export function parseUserMention(mention: string): string | null {
  const match = mention.match(/^<@([A-Z0-9]+)>$/);
  return match ? match[1] : null;
}

/**
 * Truncate text to a maximum length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Delay execution for a specified time
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        const delayMs = initialDelayMs * Math.pow(2, i);
        await delay(delayMs);
      }
    }
  }
  
  throw lastError!;
}

