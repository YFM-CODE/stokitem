/**
 * Global Authentication Store (Terhubung dengan Session Backend PHP)
 * resources/js/state/authStore.js
 */

import { createStore } from '../core/reactivity.js';

const cached = sessionStorage.getItem('stokitem_session_user');
const initialUser = cached ? JSON.parse(cached) : null;

export const authStore = createStore({
    isLoggedIn: !!initialUser,
    user: initialUser
});

export const authActions = {
    setUser(user) {
        if (user) {
            sessionStorage.setItem('stokitem_session_user', JSON.stringify(user));
        } else {
            sessionStorage.removeItem('stokitem_session_user');
        }
        authStore.setState({
            isLoggedIn: !!user,
            user: user || null
        });
    },

    clearUser() {
        sessionStorage.removeItem('stokitem_session_user');
        authStore.setState({
            isLoggedIn: false,
            user: null
        });
    },

    getDashboardPath(role) {
        if (role === 'Admin') return '/admin/dashboard';
        if (role === 'Petugas') return '/petugas/dashboard';
        if (role === 'Pimpinan') return '/pimpinan/dashboard';
        return '/login';
    }
};
