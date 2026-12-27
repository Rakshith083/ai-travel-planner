import { node } from "@google/adk";

export const retryNode = node(
    (_context, review) => {
        console.log('RETRY BRANCH EXECUTED');
        return review;
    },
    { name: 'retry_node' }
)

export const approvedNode = node(
  (_ctx, review) => {
    console.log('ITINERARY APPROVED');

    return {
      status: 'approved',
      review
    };
  },
  { name: 'approved_node' }
);

export const maxAttemptsNode = node(
  (_ctx, review) => {
    console.log('MAXIMUM ATTEMPTS REACHED');

    return {
      status: 'max_attempts_reached',
      review
    };
  },
  { name: 'max_attempts_node' }
);