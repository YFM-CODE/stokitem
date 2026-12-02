/**
 * Native DOM Builder Engine (Murni document.createElement & appendChild — Tanpa Backtick & Tanpa innerHTML)
 * resources/js/core/dom.js
 */

export function h(tag, props = null, ...children) {
    if (typeof tag === 'function') {
        return tag({ ...(props || {}), children });
    }

    const el = document.createElement(tag);

    if (props && typeof props === 'object') {
        for (const [key, value] of Object.entries(props)) {
            if (value === null || value === undefined || value === false) {
                continue;
            }

            if (key === 'className' || key === 'class') {
                el.className = String(value);
            } else if (key === 'style' && typeof value === 'object') {
                for (const [sKey, sVal] of Object.entries(value)) {
                    if (sVal !== null && sVal !== undefined) {
                        if (sKey.startsWith('--')) {
                            el.style.setProperty(sKey, String(sVal));
                        } else {
                            el.style[sKey] = String(sVal);
                        }
                    }
                }
            } else if (key === 'dataset' && typeof value === 'object') {
                for (const [dKey, dVal] of Object.entries(value)) {
                    if (dVal !== null && dVal !== undefined) {
                        el.dataset[dKey] = String(dVal);
                    }
                }
            } else if (key.startsWith('on') && typeof value === 'function') {
                const eventName = key.slice(2).toLowerCase();
                el.addEventListener(eventName, value);
            } else if (key === 'value' && 'value' in el) {
                el.value = String(value);
            } else if (key === 'checked' && 'checked' in el) {
                el.checked = Boolean(value);
            } else if (value === true) {
                el.setAttribute(key, '');
            } else {
                el.setAttribute(key, String(value));
            }
        }
    }

    appendChildren(el, children);
    return el;
}

function appendChildren(parent, children) {
    for (const child of children) {
        if (child === null || child === undefined || child === false || child === true) {
            continue;
        }
        if (Array.isArray(child)) {
            appendChildren(parent, child);
        } else if (child instanceof Node) {
            parent.appendChild(child);
        } else {
            parent.appendChild(document.createTextNode(String(child)));
        }
    }
}

export function mountDom(target, nodeOrNodes) {
    if (!target) return;
    target.replaceChildren();
    if (Array.isArray(nodeOrNodes)) {
        appendChildren(target, nodeOrNodes);
    } else if (nodeOrNodes instanceof Node) {
        target.appendChild(nodeOrNodes);
    }
}
