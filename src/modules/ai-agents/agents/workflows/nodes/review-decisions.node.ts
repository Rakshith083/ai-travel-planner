import { createEvent, node, type NodeContext } from "@google/adk";
import { decideNextStep, parseJson } from "../../../services/helper.js";

export const reviewDecisionNode = node(
    (ctx: NodeContext, input: unknown) => {
        console.log('DECISION NODE INPUT:', input);
        // console.log('CONTEXT:', _ctx);
        const rawInput: string = typeof (input) === 'string' ? input : JSON.stringify(input);
        const review = parseJson(rawInput);
        const value = ctx.state.get('attempts');
        const attempts = (typeof value === 'number' ? value : 0) + 1;
        ctx.state.set('attempts', attempts);
        const decision = decideNextStep(review.approved, attempts);
        console.log('ATTEMPT:', attempts);
        console.log('REVIEW DECISION:', decision);

        return createEvent({
            route: decision,
            output: review
        });
    },
    {
        name: 'review_decision'
    }
)