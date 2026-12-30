import { Workflow, node } from '@google/adk';

import { createItineraryAgent } from '../sub-agents/itinerary.agent.js';
import { createReviewAgent } from '../sub-agents/review.agent.js';
import { createBudgetAnalysisAgent } from '../sub-agents/budget-analysis.agent.js';

import { reviewDecisionNode } from './nodes/review-decisions.node.js';
import {
  approvedNode,
  maxAttemptsNode,
  retryNode,
} from './nodes/decision-results.node.js';

import { finalResultNode } from './nodes/final-result.node.js';

import type { AIModelConfig } from '../../ai-config.service.js';

export function createItineraryLoopWorkflow(config: AIModelConfig) {

  const itineraryNode = node(createItineraryAgent(config));
  const reviewerNode = node(createReviewAgent(config));
  const budgetAnalysisNode = node(createBudgetAnalysisAgent(config));

  return new Workflow({
    name: 'itinerary_loop_workflow',

    edges: [
      [
        'START',
        itineraryNode,
        reviewerNode,
        reviewDecisionNode,
      ],
      [
        reviewDecisionNode,
        {
          approved: approvedNode,
          retry: retryNode,
          max_attempts_reached: maxAttemptsNode,
        },
      ],
      [
        retryNode,
        itineraryNode,
      ],
      [
        approvedNode,
        budgetAnalysisNode,
      ],
      [
        budgetAnalysisNode,
        finalResultNode,
      ],
    ],
  });
}