import { Workflow, node } from '@google/adk';
import { itineraryAgent } from '../sub-agents/itinerary.agent';
import { reviewAgent } from '../sub-agents/review.agent';
import { reviewDecisionNode } from './nodes/review-decisions.node';
import { approvedNode, maxAttemptsNode, retryNode } from './nodes/decision-results.node';
import { budgetAnalysisAgent } from '../sub-agents/budget-analysis.agent';
import { finalResultNode } from './nodes/final-result.node';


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