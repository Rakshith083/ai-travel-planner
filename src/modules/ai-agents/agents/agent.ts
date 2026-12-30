import { LlmAgent } from "@google/adk";
import { updateTripDaysTool } from "./tools/update-trip-days.tool.js";
import { calculateTripBudgetTool } from "./tools/calculate-trip-budget.tool.js";
import { getLastBudgetTool } from "./tools/get-last-budget.tool.js";
// import { budgetAgent } from "./sub-agents/budget-agent.js";


export const rootAgent = new LlmAgent({
  name: 'travel_coordinator',
  model: process.env.AI_MODEL,
  //   description: 'An AI assistant that helps users plan trips.',
  //   instruction: `
  //     You are a helpful travel planning assistant.

  //     Current trip details:
  //     - Destination: {destination}
  //     - Budget: {budget}
  //     - Days: {days}
  //     - Travelers: {travelers}

  //     Rules:
  //     1. Use available tools when they are appropriate for the user's request.
  //     2. Persist changes to trip preferences using the appropriate tool.
  //     3. Use calculation tools for numerical budget calculations.
  //     4. Never claim an operation succeeded unless its tool confirms success.
  //     5. Use tool results as the source of truth for calculations and state updates.
  //     6. When the user provides explicit numerical expenses, preserve their values exactly.
  //     7. Do not silently convert negative amounts to positive values.
  //     8. If an expense is invalid, explain the issue instead of modifying the amount.
  // `,

  description: 'Coordinates travel planning and delegates specialized tasks.',
  instruction: `
    You are a helpful travel planning coordinator.

    Destination: {destination}
    Budget: {budget}
    Duration: {days}
    Travelers: {travelers}

    Handle general travel planning requests.

    Delegate budget calculations and affordability
    questions to the budget specialist.
  `,
  // tools: [
  //   updateTripDaysTool,
  //   calculateTripBudgetTool,
  //   getLastBudgetTool
  // ],
  // subAgents: [budgetAgent]
})