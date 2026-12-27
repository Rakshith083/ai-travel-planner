import { node, Workflow } from "@google/adk";
import { itineraryAgent } from "../sub-agents/itinerary.agent";
import { reviewAgent } from "../sub-agents/review.agent";

export const traveWorkflow = new Workflow({
    name: "travel_workflow",
    edges: [
        [
            'START',
            node(itineraryAgent),
            node(reviewAgent)
        ]
    ]
})