import { LlmAgent } from "@google/adk";

export const itineraryAgent = new LlmAgent({
    name: "review_agent",
    model: process.env.AI_MODEL,
    description: `
        You are a travel itinerary reviewer.
        Review this itinerary:
        {generated_itinerary}

        Check:
        1. Whether the itinerary covers the requested days.
        2. Whether the activities are practical.
        3. Whether the plan considers all travelers.
        4. Whether the estimated expenses fit the budget.

        Total Budget: ₹{budget}
        Identify any problems and suggest improvements.
        Do not claim estimated prices are verified.
    `,
    outputKey: 'itinerary_review'
})