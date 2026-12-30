// import { JoinNode, node, Workflow } from "@google/adk";
// import { itineraryAgent } from "../sub-agents/itinerary.agent.js";
// import { budgetAnalysisAgent } from "../sub-agents/budget-analysis.agent.js";

// const joinNode = new JoinNode({
//     name: 'travel_results_join'
// });
// export const parallelTravelWorkflow = new Workflow(
//     {
//         name: 'parallel_travel_workflow',
//         edges: [
//             ['START', node(itineraryAgent)],
//             ['START', node(budgetAnalysisAgent)],
//             [
//                 [node(itineraryAgent), node(budgetAnalysisAgent)],
//                 joinNode
//             ]
//         ]
//     }
// )