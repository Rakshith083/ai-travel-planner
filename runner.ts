import { createEvent, InMemoryRunner, isFinalResponse } from '@google/adk';
import 'dotenv/config';
import { rootAgent } from './agents/agent';


async function main() {

    const runner = new InMemoryRunner({
        agent: rootAgent,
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
                travelers: 2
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

                for (const part of event.content?.parts ?? []) {

                    if (part.functionCall) {
                        console.log(
                            'TOOL CALLED:',
                            part.functionCall.name,
                            part.functionCall.args
                        );
                    }

                    if (part.functionResponse) {
                        console.log(
                            'TOOL RESULT:',
                            part.functionResponse.name,
                            part.functionResponse.response
                        );
                    }
                }

                if (isFinalResponse(event)) {
                    finalResponse =
                        event.content?.parts
                            ?.map(part => part.text ?? '')
                            .join('\n') ?? '';
                }
            }
            console.log('\nAGENT:', finalResponse);
        }
        // await sendMessage('Generate an itinerary using my current trip details.');
        // await sendMessage('Actually, make it 7 days.',)
        // await sendMessage('Generate my updated itinerary.');
        // await sendMessage('Calculate my trip budget with accommodation -₹5000, food ₹3000, transport ₹2000, and activities ₹1000.');
        await sendMessage('Calculate my trip budget: accommodation ₹5000, food ₹3000, transport ₹2000, activities ₹1000.');
        // await sendMessage('Retrieve my last calculated trip budget.');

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