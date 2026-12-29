import { Workflow, node } from '@google/adk';
import { itineraryAgent } from '../sub-agents/itinerary.agent.js';
import { reviewAgent } from '../sub-agents/review.agent.js';
import { reviewDecisionNode } from './nodes/review-decisions.node.js';
import { approvedNode, maxAttemptsNode, retryNode } from './nodes/decision-results.node.js';
import { budgetAnalysisAgent } from '../sub-agents/budget-analysis.agent.js';
import { finalResultNode } from './nodes/final-result.node.js';


const itineraryNode = node(itineraryAgent);
const reviewerNode = node(reviewAgent);
const budgetAnalysisNode = node(budgetAnalysisAgent);

export const itineraryLoopWorkflow = new Workflow({
  name: 'itinerary_loop_workflow',
  edges: [
    [
      'START',
      itineraryNode,
      reviewerNode,
      reviewDecisionNode
    ],
    [
      reviewDecisionNode,
      {
        approved: approvedNode,
        retry: retryNode,
        max_attempts_reached: maxAttemptsNode
      }
    ],
    [
      retryNode,
      itineraryNode
    ],
    [
      approvedNode,
      budgetAnalysisNode
    ],
    [
      budgetAnalysisNode,
      finalResultNode
    ]
  ]
});