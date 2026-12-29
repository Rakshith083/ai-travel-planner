import { FunctionTool } from "@google/adk";
import z from "zod";

export const updateTripDaysTool = new FunctionTool({
    name: 'update_trip_days',
    description: 'Updates the number of days for the current trip.',
    parameters: z.object({
        days: z.number().int().min(1)
    }),
    execute: async ({ days }, toolContext) => {
        if (!toolContext) {
            return {
                success: false,
                message: 'Tool context is unavailable',
            }
        }
        toolContext.state.set('days', days);
        return {
            success: true,
            days,
            message: `Trip duration updated to ${days} days`,
        }
    }
})