import { createEvent, InMemoryRunner, isFinalResponse } from '@google/adk';
import 'dotenv/config';
import { rootAgent } from './agents/agent';
import { parallelTravelWorkflow } from './agents/workflows/parallel-travel-workflow';
import { traveWorkflow } from './agents/workflows/travel-workflow';
import { itineraryLoopWorkflow } from './agents/workflows/itinerary-loop.workflow';

async function main() {

    const runner = new InMemoryRunner({
        // agent: rootAgent,
        // agent:traveWorkflow,
        // agent: parallelTravelWorkflow,
        agent: itineraryLoopWorkflow,
        appName: 'ai_travel_planner',
    });

    try {
        const session = await runner.sessionService.createSession({
            userId: "rakshith",
            appName: 'ai_travel_planner',
            state: {
                budget: 15000,
                destination: 'Goa',
                days: 3,
                travelers: 2,
                attempts: 0
            }
        });

        console.log('Session ID:', session.id);
        console.log(session.state.budget, session.state.destination, session.state.days, session.state.travelers)


        async function sendMessage(message: string) {
            let finalResponse: string = '';
            console.log(`\nUSER: ${message}`)
            const events = runner.runAsync({
                sessionId: session.id,
                userId: "rakshith",
                newMessage: {
                    role: 'user',
                    parts: [
                        {
                            text: message
                        }
                    ]
                }
            });
            for await (const event of events) {

                // for (const part of event.content?.parts ?? []) {

                //     // if (part.functionCall) {
                //     //     console.log(
                //     //         'TOOL CALLED:',
                //     //         part.functionCall.name,
                //     //         part.functionCall.args
                //     //     );
                //     // }

                //     // if (part.functionResponse) {
                //     //     console.log(
                //     //         'TOOL RESULT:',
                //     //         part.functionResponse.name,
                //     //         part.functionResponse.response
                //     //     );
                //     // }

                //     console.log({
                //         author: event.author,
                //         output: event.output,
                //         nodeInfo: event.nodeInfo,
                //         // content: event.content?.parts
                //         //     ?.map(part => part.text ?? '')
                //         //     .join('\n')
                //     });
                // }


                // if (isFinalResponse(event)) {
                //     finalResponse =
                //         event.content?.parts
                //             ?.map(part => part.text ?? '')
                //             .join('\n') ?? '';
                // }

                console.log('WORKFLOW EVENT:', {
                    author: event.author,
                    nodeInfo: event.nodeInfo,
                    output: event.output,
                    content: event.content,
                    errorCode: event.errorCode,
                    errorMessage: event.errorMessage,
                    isFinal: isFinalResponse(event)
                });

                // if (isFinalResponse(event)) {
                //     finalResponse =
                //         event.content?.parts
                //             ?.map(part => part.text ?? '')
                //             .join('\n') ?? '';
                // }

                if (isFinalResponse(event)) {

                    if (event.content?.parts?.length) {

                        finalResponse = event.content.parts
                            .map(part => part.text ?? '')
                            .join('\n');

                    } else if (event.output !== undefined) {

                        finalResponse =
                            typeof event.output === 'string'
                                ? event.output
                                : JSON.stringify(event.output, null, 2);
                    }
                }
            }
            console.log('\nAGENT:', finalResponse);
        }
        // await sendMessage('Generate an itinerary using my current trip details.');
        // await sendMessage('Actually, make it 7 days.',)
        // await sendMessage('Generate my updated itinerary.');
        // await sendMessage('Calculate my trip budget with accommodation -₹5000, food ₹3000, transport ₹2000, and activities ₹1000.');
        // await sendMessage('Calculate my trip budget: accommodation ₹5000, food ₹3000, transport ₹2000, activities ₹1000.');
        // await sendMessage('Retrieve my last calculated trip budget.');

        await sendMessage('Plan a 3-day Goa trip for 2 travelers under ₹15000.');

        const existingSession = await runner.sessionService.getSession({
            sessionId: session.id,
            userId: 'rakshith',
            appName: 'ai_travel_planner'
        });

        /*
        const updateStateEvent = createEvent({
            invocationId: crypto.randomUUID(),
            author: 'travel_app',
            actions: {
                stateDelta: {
                    days: 5
                }
            }
        });

        await runner.sessionService.appendEvent({
            event: updateStateEvent,
            session: existingSession!
        })
        */
        console.log(
            '\nTotal stored events:',
            existingSession?.events.length,
        );
        console.log(existingSession?.state.budget, existingSession?.state.destination, existingSession?.state.days, existingSession?.state.travelers);
    }
    catch (error) {
        console.error(error)
    }
    finally {
        runner.close()
    }
}

main().catch(e => { console.error(e) })