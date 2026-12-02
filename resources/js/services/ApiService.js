/**
 * API Service (Pure HTTP Client Fetch + In-Memory Cache untuk Navigasi Tab Instan Tanpa Flicker)
 * resources/js/services/ApiService.js
 */

import { config } from '../config/app.js';

export class ApiService {
    static baseUrl = config.apiUrl;
    static #cache = new Map();

    static buildHeaders(extraHeaders = {}) {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...extraHeaders
        };

        const token = sessionStorage.getItem('stokitem_auth_token');
        if (token) {
            headers['Authorization'] = 'Bearer ' + token;
        }

        return headers;
    }

    static buildUrl(endpoint, params = {}) {
        let normalizedEndpoint = endpoint;
        if (this.baseUrl.includes('?') && normalizedEndpoint.includes('?')) {
            normalizedEndpoint = normalizedEndpoint.replace('?', '&');
        }

        let url = this.baseUrl + normalizedEndpoint;

        const queryEntries = Object.entries(params).filter(
            ([_, val]) => val !== undefined && val !== null && val !== '' && val !== false
        );

        if (queryEntries.length > 0) {
            const qs = queryEntries
                .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v === true ? '1' : v))
                .join('&');
            url += (url.includes('?') ? '&' : '?') + qs;
        }

        return url;
    }

    static getCached(endpoint, params = {}) {
        const url = this.buildUrl(endpoint, params);
        return this.#cache.has(url) ? this.#cache.get(url) : undefined;
    }

    static clearCache() {
        this.#cache.clear();
    }

    static async get(endpoint, params = {}) {
        const url = this.buildUrl(endpoint, params);
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',
            headers: this.buildHeaders()
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(payload?.meta?.message || payload?.message || ('HTTP Error Status: ' + response.status));
        }
        const data = payload && payload.data !== undefined ? payload.data : payload;
        this.#cache.set(url, data);
        return data;
    }

    static async post(endpoint, bodyData = {}) {
        const url = this.buildUrl(endpoint);
        const response = await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: this.buildHeaders(),
            body: JSON.stringify(bodyData)
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(payload?.meta?.message || payload?.message || ('HTTP Error Status: ' + response.status));
        }
        this.clearCache();
        return payload;
    }
}
