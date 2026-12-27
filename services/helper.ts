type Decision = 'approved' | 'retry' | 'max_attempts_reached';

export function decideNextStep(approved: boolean, attempts: number): Decision {
    if (approved) {
        return 'approved';
    }

    if (attempts >= 3) {
        return 'max_attempts_reached';
    }

    return 'retry';
}


export function parseJson(raw: string) {
    const cleaned = raw
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();

    return JSON.parse(cleaned);
}