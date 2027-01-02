import type { LlmResponse } from "@google/adk";


interface CacheEntry {
    response: LlmResponse;
    expiresAt: number;
}

export class LlmResponseCache {
    private static readonly TTL = 5 * 60 * 1000;

    private static readonly cache = new Map<string, CacheEntry>();
    static get(key: string) {
        const existing = this.cache.get(key);
        if (!existing) {
            return;
        }
        if (Date.now() > existing.expiresAt) {
            this.cache.delete(key);
            return;
        }
        return existing.response;
    }

    static set(key: string, response: LlmResponse) {
        return this.cache.set(key, {
            response,
            expiresAt: Date.now() + this.TTL,
        });
    }
    
    static clear() {
        return this.cache.clear()
    }
}