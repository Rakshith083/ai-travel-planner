import { LlmAgent } from "@google/adk";
import { calculateTripBudgetTool } from "../tools/calculate-trip-budget.tool.js";

export const budgetAgent = new LlmAgent({
    name: 'budget_agent',
    description: 'Specializes in travel budget calculations and affordability checks.',
    model: process.env.AI_MODEL,
    instruction: `
        You are a travel budget specialist.
        Current budget: {budget}
        Travelers: {travelers}
        Use the budget calculation tool when appropriate.
        Explain whether the estimated expenses fit within the total available budget.
    `,
    tools: [
        calculateTripBudgetTool
    ]
})