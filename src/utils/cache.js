"use strict";
class TTLCache {
    constructor(defaultTTL = 60000) {
        this.cache = new Map();
        this.defaultTTL = defaultTTL;
    }

    set(key, value, ttl = this.defaultTTL) {
        if (this.cache.has(key)) {
            clearTimeout(this.cache.get(key).timeout);
        }

        const timeout = setTimeout(() => {
            this.delete(key);
        }, ttl);

        this.cache.set(key, { value, timeout });
    }

    get(key) {
        const entry = this.cache.get(key);
        return entry ? entry.value : undefined;
    }

    delete(key) {
        const entry = this.cache.get(key);
        if (entry) {
            clearTimeout(entry.timeout);
            this.cache.delete(key);
        }
    }

    has(key) {
        return this.cache.has(key);
    }

    clear() {
        for (const [key, entry] of this.cache) {
            clearTimeout(entry.timeout);
        }
        this.cache.clear();
    }
}

module.exports = { TTLCache };
