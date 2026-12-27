import { LlmAgent } from "@google/adk";

export const reviewAgent = new LlmAgent({
    name: "review_agent",
    model: process.env.AI_MODEL,
      description: 'Reviews travel itineraries.',
    instruction: `
        You are a travel itinerary reviewer.
        Review the following itinerary:
        {generated_itinerary}
        
        Check:
        1. Whether the itinerary covers the requested days.
        2. Whether the activities are practical.
        3. Whether the plan considers all travelers.
        4. Whether the estimated expenses are reasonable.
        Provide a concise review and suggested improvements.

        Return your review in the following JSON format:
        Return strict valid JSON only.
        {
            "approved": true or false,
            "feedback": "Your review comments"
        }
        Set approved to true only if the itinerary meets the requirements.
        Otherwise, set approved to false and explain what needs improvement.
        Return only valid JSON.
        `,
    outputKey: 'itinerary_review'
})