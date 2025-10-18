/**
 * Block Kit templates for Cost Guardian Bot
 */

import { Block } from '@slack/web-api';
import { headerBlock, sectionBlock, dividerBlock, contextBlock, fieldsBlock } from './common';

export interface CostSummary {
  provider: 'aws' | 'gcp' | 'azure';
  totalCost: number;
  previousCost: number;
  period: string;
  topServices: Array<{ name: string; cost: number }>;
  budgetLimit?: number;
}

export interface CostAnomaly {
  service: string;
  currentCost: number;
  expectedCost: number;
  percentageIncrease: number;
  timestamp: string;
}

/**
 * Get provider emoji
 */
function getProviderEmoji(provider: string): string {
  const emojiMap: Record<string, string> = {
    aws: '☁️',
    gcp: '🌐',
    azure: '🔷',
  };
  return emojiMap[provider] || '💰';
}

/**
 * Format currency
 */
function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Create cost summary message
 */
export function costSummaryMessage(summary: CostSummary): Block[] {
  const emoji = getProviderEmoji(summary.provider);
  const costChange = summary.totalCost - summary.previousCost;
  const percentageChange = ((costChange / summary.previousCost) * 100).toFixed(1);
  const changeEmoji = costChange > 0 ? '📈' : '📉';
  const changeText =
    costChange > 0
      ? `+${formatCurrency(costChange)} (+${percentageChange}%)`
      : `${formatCurrency(costChange)} (${percentageChange}%)`;

  const blocks: Block[] = [
    headerBlock(`${emoji} Cloud Cost Summary`),
    sectionBlock(`*Provider:* ${summary.provider.toUpperCase()}\n*Period:* ${summary.period}`),
    dividerBlock(),
    sectionBlock(
      `*Total Cost:* ${formatCurrency(summary.totalCost)}\n${changeEmoji} ${changeText} from previous period`
    ),
  ];

  // Add budget warning if applicable
  if (summary.budgetLimit && summary.totalCost > summary.budgetLimit * 0.8) {
    const percentageUsed = ((summary.totalCost / summary.budgetLimit) * 100).toFixed(0);
    blocks.push(
      dividerBlock(),
      sectionBlock(
        `⚠️ *Budget Alert:* You've used ${percentageUsed}% of your ${formatCurrency(summary.budgetLimit)} budget`
      )
    );
  }

  // Add top services
  if (summary.topServices.length > 0) {
    blocks.push(dividerBlock());
    blocks.push(sectionBlock('*Top Services:*'));
    
    const fields = summary.topServices.map((service) => ({
      title: service.name,
      value: formatCurrency(service.cost),
    }));
    
    blocks.push(fieldsBlock(fields));
  }

  return blocks;
}

/**
 * Create cost anomaly alert message
 */
export function costAnomalyAlertMessage(anomaly: CostAnomaly): Block[] {
  return [
    headerBlock('🚨 Cost Anomaly Detected'),
    sectionBlock(
      `An unusual spending pattern has been detected for *${anomaly.service}*`
    ),
    dividerBlock(),
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Current Cost:*\n${formatCurrency(anomaly.currentCost)}`,
        },
        {
          type: 'mrkdwn',
          text: `*Expected Cost:*\n${formatCurrency(anomaly.expectedCost)}`,
        },
        {
          type: 'mrkdwn',
          text: `*Increase:*\n+${anomaly.percentageIncrease.toFixed(1)}%`,
        },
        {
          type: 'mrkdwn',
          text: `*Detected:*\n${new Date(anomaly.timestamp).toLocaleString()}`,
        },
      ],
    },
    dividerBlock(),
    sectionBlock(
      '💡 *Recommendations:*\n• Review recent resource changes\n• Check for unexpected scaling events\n• Verify resource cleanup policies'
    ),
  ];
}

/**
 * Create budget threshold alert
 */
export function budgetThresholdAlertMessage(
  provider: string,
  currentCost: number,
  budgetLimit: number,
  period: string
): Block[] {
  const percentageUsed = ((currentCost / budgetLimit) * 100).toFixed(0);
  const remaining = budgetLimit - currentCost;

  return [
    headerBlock('⚠️ Budget Threshold Alert'),
    sectionBlock(
      `Your ${provider.toUpperCase()} spending has reached *${percentageUsed}%* of your budget for ${period}`
    ),
    dividerBlock(),
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Current Spending:*\n${formatCurrency(currentCost)}`,
        },
        {
          type: 'mrkdwn',
          text: `*Budget Limit:*\n${formatCurrency(budgetLimit)}`,
        },
        {
          type: 'mrkdwn',
          text: `*Remaining:*\n${formatCurrency(remaining)}`,
        },
        {
          type: 'mrkdwn',
          text: `*Percentage Used:*\n${percentageUsed}%`,
        },
      ],
    },
    dividerBlock(),
    contextBlock([
      'Consider reviewing your infrastructure and implementing cost optimization strategies.',
    ]),
  ];
}

/**
 * Create cost optimization recommendations
 */
export function costOptimizationMessage(recommendations: Array<{ title: string; description: string; potentialSavings: number }>): Block[] {
  const blocks: Block[] = [
    headerBlock('💡 Cost Optimization Opportunities'),
    sectionBlock('Here are some recommendations to reduce your cloud spending:'),
    dividerBlock(),
  ];

  recommendations.forEach((rec, index) => {
    blocks.push(
      sectionBlock(
        `*${index + 1}. ${rec.title}*\n${rec.description}\n💰 Potential Savings: ${formatCurrency(rec.potentialSavings)}/month`
      ),
      dividerBlock()
    );
  });

  return blocks;
}

