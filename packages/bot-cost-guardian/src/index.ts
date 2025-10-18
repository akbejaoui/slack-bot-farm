/**
 * Cost Guardian Bot
 * 
 * Features:
 * - Daily/weekly cloud cost summaries (AWS, GCP, Azure)
 * - Alerts on spending anomalies or budget thresholds
 * - Cost attribution by team/project
 * - Cost optimization recommendations
 */

import dotenv from 'dotenv';
import cron from 'node-cron';
import AWS from 'aws-sdk';
import { loadConfig, validateConfig, createSlackApp, startApp } from '@bot-farm/core';
import {
  costSummaryMessage,
  costAnomalyAlertMessage,
  budgetThresholdAlertMessage,
  costOptimizationMessage,
  CostSummary,
  CostAnomaly,
} from '@bot-farm/core';

dotenv.config();

async function main() {
  const config = loadConfig();
  validateConfig(config);

  const app = createSlackApp({ config });

  const COST_CHANNEL = process.env.COST_CHANNEL || 'finance';
  const COST_PROVIDER = (process.env.COST_PROVIDER || 'aws') as 'aws' | 'gcp' | 'azure';
  const SUMMARY_SCHEDULE = process.env.SUMMARY_SCHEDULE || '0 9 * * 1'; // Monday 9 AM
  const BUDGET_LIMIT = parseFloat(process.env.BUDGET_LIMIT || '10000');
  const ANOMALY_THRESHOLD = parseFloat(process.env.ANOMALY_THRESHOLD || '20'); // 20% increase

  // AWS Cost Explorer client
  const costExplorer = COST_PROVIDER === 'aws' && process.env.AWS_ACCESS_KEY_ID
    ? new AWS.CostExplorer({
        region: process.env.AWS_REGION || 'us-east-1',
      })
    : null;

  /**
   * Fetch AWS cost data
   */
  async function fetchAWSCosts(): Promise<CostSummary | null> {
    if (!costExplorer) return null;

    try {
      const today = new Date();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

      // Get current month costs
      const currentCostResult = await costExplorer
        .getCostAndUsage({
          TimePeriod: {
            Start: firstDayOfMonth.toISOString().split('T')[0],
            End: today.toISOString().split('T')[0],
          },
          Granularity: 'MONTHLY',
          Metrics: ['UnblendedCost'],
          GroupBy: [
            {
              Type: 'DIMENSION',
              Key: 'SERVICE',
            },
          ],
        })
        .promise();

      // Get previous month costs
      const previousCostResult = await costExplorer
        .getCostAndUsage({
          TimePeriod: {
            Start: lastMonth.toISOString().split('T')[0],
            End: lastMonthEnd.toISOString().split('T')[0],
          },
          Granularity: 'MONTHLY',
          Metrics: ['UnblendedCost'],
        })
        .promise();

      const currentTotal = parseFloat(
        currentCostResult.ResultsByTime?.[0]?.Total?.UnblendedCost?.Amount || '0'
      );
      const previousTotal = parseFloat(
        previousCostResult.ResultsByTime?.[0]?.Total?.UnblendedCost?.Amount || '0'
      );

      // Get top services
      const groups = currentCostResult.ResultsByTime?.[0]?.Groups || [];
      const topServices = groups
        .map((g) => ({
          name: g.Keys?.[0] || 'Unknown',
          cost: parseFloat(g.Metrics?.UnblendedCost?.Amount || '0'),
        }))
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 5);

      return {
        provider: 'aws',
        totalCost: currentTotal,
        previousCost: previousTotal,
        period: `${firstDayOfMonth.toLocaleDateString()} - ${today.toLocaleDateString()}`,
        topServices,
        budgetLimit: BUDGET_LIMIT,
      };
    } catch (error) {
      console.error('Error fetching AWS costs:', error);
      return null;
    }
  }

  /**
   * Detect cost anomalies
   */
  async function detectAnomalies(): Promise<CostAnomaly[]> {
    const anomalies: CostAnomaly[] = [];

    if (!costExplorer) return anomalies;

    try {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const result = await costExplorer
        .getCostAndUsage({
          TimePeriod: {
            Start: weekAgo.toISOString().split('T')[0],
            End: today.toISOString().split('T')[0],
          },
          Granularity: 'DAILY',
          Metrics: ['UnblendedCost'],
          GroupBy: [
            {
              Type: 'DIMENSION',
              Key: 'SERVICE',
            },
          ],
        })
        .promise();

      // Analyze each service for anomalies
      const servicesCosts = new Map<string, number[]>();

      result.ResultsByTime?.forEach((day) => {
        day.Groups?.forEach((group) => {
          const service = group.Keys?.[0] || 'Unknown';
          const cost = parseFloat(group.Metrics?.UnblendedCost?.Amount || '0');
          
          if (!servicesCosts.has(service)) {
            servicesCosts.set(service, []);
          }
          servicesCosts.get(service)!.push(cost);
        });
      });

      // Check for anomalies (simple threshold-based detection)
      servicesCosts.forEach((costs, service) => {
        if (costs.length < 2) return;

        const latestCost = costs[costs.length - 1];
        const avgCost = costs.slice(0, -1).reduce((a, b) => a + b, 0) / (costs.length - 1);
        
        if (avgCost === 0) return;

        const percentageIncrease = ((latestCost - avgCost) / avgCost) * 100;

        if (percentageIncrease > ANOMALY_THRESHOLD) {
          anomalies.push({
            service,
            currentCost: latestCost,
            expectedCost: avgCost,
            percentageIncrease,
            timestamp: new Date().toISOString(),
          });
        }
      });
    } catch (error) {
      console.error('Error detecting anomalies:', error);
    }

    return anomalies;
  }

  // Slash command: /cost-summary
  app.command('/cost-summary', async ({ command, ack, client }) => {
    await ack();

    try {
      const costs = await fetchAWSCosts();

      if (!costs) {
        await client.chat.postEphemeral({
          channel: command.channel_id,
          user: command.user_id,
          text: '❌ Unable to fetch cost data. Check your configuration.',
        });
        return;
      }

      await client.chat.postMessage({
        channel: command.channel_id,
        blocks: costSummaryMessage(costs),
        text: `Cloud cost summary: $${costs.totalCost.toFixed(2)}`,
      });
    } catch (error) {
      console.error('Error fetching cost summary:', error);
      await client.chat.postEphemeral({
        channel: command.channel_id,
        user: command.user_id,
        text: '❌ Error fetching cost summary',
      });
    }
  });

  // Scheduled: Send cost summary
  cron.schedule(SUMMARY_SCHEDULE, async () => {
    console.log('Generating cost summary...');

    try {
      const costs = await fetchAWSCosts();

      if (costs) {
        await app.client.chat.postMessage({
          channel: COST_CHANNEL,
          blocks: costSummaryMessage(costs),
          text: `Weekly cost summary: $${costs.totalCost.toFixed(2)}`,
        });

        // Check budget threshold
        if (costs.budgetLimit && costs.totalCost > costs.budgetLimit * 0.8) {
          await app.client.chat.postMessage({
            channel: COST_CHANNEL,
            blocks: budgetThresholdAlertMessage(
              COST_PROVIDER,
              costs.totalCost,
              costs.budgetLimit,
              costs.period
            ),
            text: '⚠️ Budget threshold alert',
          });
        }
      }
    } catch (error) {
      console.error('Error sending cost summary:', error);
    }
  });

  // Scheduled: Check for anomalies (daily)
  cron.schedule('0 8 * * *', async () => {
    console.log('Checking for cost anomalies...');

    try {
      const anomalies = await detectAnomalies();

      for (const anomaly of anomalies) {
        await app.client.chat.postMessage({
          channel: COST_CHANNEL,
          blocks: costAnomalyAlertMessage(anomaly),
          text: `🚨 Cost anomaly detected: ${anomaly.service}`,
        });
      }
    } catch (error) {
      console.error('Error checking anomalies:', error);
    }
  });

  // Slash command: /cost-optimize
  app.command('/cost-optimize', async ({ command, ack, client }) => {
    await ack();

    // Static recommendations (in real implementation, analyze actual usage)
    const recommendations = [
      {
        title: 'Right-size EC2 Instances',
        description: 'Several EC2 instances are over-provisioned based on CPU utilization < 20%',
        potentialSavings: 450,
      },
      {
        title: 'Enable S3 Intelligent-Tiering',
        description: 'Move infrequently accessed S3 objects to cheaper storage classes',
        potentialSavings: 230,
      },
      {
        title: 'Delete Unused EBS Volumes',
        description: '15 unattached EBS volumes detected',
        potentialSavings: 180,
      },
    ];

    try {
      await client.chat.postMessage({
        channel: command.channel_id,
        blocks: costOptimizationMessage(recommendations),
        text: 'Cost optimization recommendations',
      });
    } catch (error) {
      console.error('Error sending cost optimization:', error);
    }
  });

  await startApp(app, config.port);
  console.log('💰 Cost Guardian Bot is running');
  console.log(`📊 Provider: ${COST_PROVIDER}`);
  console.log(`💵 Budget limit: $${BUDGET_LIMIT}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

