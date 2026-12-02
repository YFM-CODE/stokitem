/**
 * Frontend Security Utilities (Immutability & Input/URL Sanitization)
 * resources/js/core/security.js
 */

const SAFE_PROTOCOLS = new Set(['https:', 'http:']);
const CONTROL_CHARS_REGEX = /\p{Cc}/gu;
const HTML_TAG_REGEX = /<[^>]*>/g;
const DANGEROUS_SCHEME_REGEX = /^\s*(javascript|vbscript|data|file|blob):/i;

export function deepFreeze(target) {
    if (target === null || typeof target !== 'object' || Object.isFrozen(target)) {
        return target;
    }

    Object.freeze(target);

    for (const key of Object.keys(target)) {
        const value = target[key];
        if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
            deepFreeze(value);
        }
    }

    return target;
}

export function sanitizeText(input, maxLength = 160) {
    if (typeof input !== 'string') {
        return '';
    }

    return input
        .replace(CONTROL_CHARS_REGEX, '')
        .replace(HTML_TAG_REGEX, '')
        .trim()
        .slice(0, maxLength);
}

export function sanitizeUrl(rawUrl) {
    if (typeof rawUrl !== 'string') {
        return '#';
    }

    const trimmed = rawUrl.trim().replace(CONTROL_CHARS_REGEX, '');

    if (!trimmed || DANGEROUS_SCHEME_REGEX.test(trimmed)) {
        return '#';
    }

    if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
        return trimmed.startsWith('//') ? '#' : trimmed;
    }

    try {
        const parsed = new URL(trimmed);
        return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : '#';
    } catch {
        return '#';
    }
}
