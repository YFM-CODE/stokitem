/**
 * Core Reactivity Engine (Vanilla JS Proxy Store)
 * resources/js/core/reactivity.js
 */

export class Store {
    #rawState;
    #state;
    #listeners = new Set();

    constructor(initialState = {}) {
        this.#rawState = { ...initialState };
        const self = this;

        this.#state = new Proxy(this.#rawState, {
            set(target, key, value) {
                target[key] = value;
                self.notify();
                return true;
            }
        });
    }

    getState() {
        return this.#state;
    }

    // Mekanisme batching update 1 kali pemicu notifikasi
    setState(newState) {
        Object.assign(this.#rawState, newState);
        this.notify();
    }

    subscribe(listener) {
        this.#listeners.add(listener);
        listener(this.#rawState);
        return () => this.#listeners.delete(listener);
    }

    notify() {
        this.#listeners.forEach(listener => listener(this.#rawState));
    }
}

export const createStore = (initialState) => new Store(initialState);
