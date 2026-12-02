/**
 * UI State Store (Navigation Drawer)
 * resources/js/state/uiStore.js
 */

import { createStore } from '../core/reactivity.js';
import { deepFreeze } from '../core/security.js';

export const uiStore = createStore({
    isDrawerOpen: false
});

export const uiActions = deepFreeze({
    openDrawer() {
        uiStore.setState({ isDrawerOpen: true });
    },
    closeDrawer() {
        uiStore.setState({ isDrawerOpen: false });
    },
    toggleDrawer() {
        const prev = uiStore.getState();
        uiStore.setState({
            isDrawerOpen: !prev.isDrawerOpen
        });
    }
});
