import { LlmAgent } from "@google/adk";

export const budgetAnalysisAgent = new LlmAgent({
    name: 'budget_analysis_agent',
    model: process.env.AI_MODEL,
    description: 'Analyzes travel budgets.',
    instruction: `
        You are a travel budget analyst.
        Destination: {destination}
        Duration: {days} days
        Travelers: {travelers}
        Total Budget: ₹{budget}

        Independently estimate the main expense categories.
        Explain your assumptions.
        Do not claim estimated prices are verified.`
})