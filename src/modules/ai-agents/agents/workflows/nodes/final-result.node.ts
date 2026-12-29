import { node, NodeContext } from "@google/adk";
import { parseJson } from "../../../services/helper.js";

export const finalResultNode = node(
    (ctx: NodeContext) => {
        const itinerary = ctx.state.get('generated_itinerary');
        let review = ctx.state.get('itinerary_review');
        review = typeof (review) === 'string' ? parseJson(review) : review;
        const budget = ctx.state.get('budget_analysis');

        return {
            status: 'completed',
            itinerary,
            review,
            budget
        };
    },
    {
        name: 'final_result'
    }
)