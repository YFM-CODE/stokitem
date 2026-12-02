/**
 * LoginPage — Halaman Login (Show/Hide Password, Deteksi Caps Lock, & Prosedur Lupa Password Opsi 1)
 * resources/js/pages/Auth/LoginPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h } from '../../core/dom.js';
import { Router } from '../../core/router.js';
import { Notify } from '../../core/notify.js';
import { ApiService } from '../../services/ApiService.js';
import { authStore, authActions } from '../../state/authStore.js';
import '../../layouts/GuestLayout.js';
import '../../components/Modal.js';

export class LoginPage extends BaseComponent {
    #isPasswordVisible = false;
    #isSubmitting = false;

    #togglePasswordVisibility() {
        const passInput = this.querySelector('#password');
        const toggleBtn = this.querySelector('#btn-toggle-password');
        if (!passInput || !toggleBtn) return;

        this.#isPasswordVisible = !this.#isPasswordVisible;
        passInput.type = this.#isPasswordVisible ? 'text' : 'password';
        toggleBtn.textContent = this.#isPasswordVisible ? 'Sembunyikan' : 'Lihat';
        toggleBtn.setAttribute('aria-pressed', this.#isPasswordVisible ? 'true' : 'false');
        passInput.focus();
    }

    #handleCapsLock(e) {
        const warningEl = this.querySelector('#caps-lock-indicator');
        if (!warningEl || typeof e.getModifierState !== 'function') return;

        const isCapsOn = e.getModifierState('CapsLock');
        warningEl.style.display = isCapsOn ? 'flex' : 'none';
    }

    #setErrorMessage(message = '') {
        const errorBox = this.querySelector('#login-error-banner');
        const errorText = this.querySelector('#login-error-text');
        if (!errorBox || !errorText) return;

        if (message) {
            errorText.textContent = message;
            errorBox.style.display = 'flex';
        } else {
            errorText.textContent = '';
            errorBox.style.display = 'none';
        }
    }

    #setSubmitting(submitting) {
        this.#isSubmitting = submitting;
        const submitBtn = this.querySelector('#btn-login-submit');
        if (!submitBtn) return;

        submitBtn.disabled = submitting;
        submitBtn.textContent = submitting ? 'Memverifikasi Kredensial...' : 'Masuk ke Sistem';
    }

    async #handleSubmit(e) {
        e.preventDefault();
        if (this.#isSubmitting) return;

        this.#setErrorMessage('');

        const identifierInput = this.querySelector('#identifier');
        const passwordInput = this.querySelector('#password');
        const identifier = identifierInput ? identifierInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';

        if (!identifier || !password) {
            this.#setErrorMessage('Username/Email dan Password wajib diisi.');
            return;
        }

        this.#setSubmitting(true);

        try {
            const response = await ApiService.post('/login', { identifier, password });
            const user = response?.data?.user || response?.user || response?.data;

            if (user && user.role) {
                authActions.setUser(user);
                Notify.success('Selamat datang, ' + (user.name || user.username) + '!');
                Router.navigate(authActions.getDashboardPath(user.role));
                return;
            }

            this.#setErrorMessage('Respons autentikasi tidak valid.');
        } catch (error) {
            const msg = error?.message || 'Gagal melakukan autentikasi ke server.';
            this.#setErrorMessage(msg);
            Notify.error(msg);
            if (passwordInput) {
                passwordInput.focus();
                passwordInput.select();
            }
        } finally {
            this.#setSubmitting(false);
        }
    }

    mounted() {
        const authState = authStore.getState();
        if (authState.isLoggedIn && authState.user?.role) {
            Router.navigate(authActions.getDashboardPath(authState.user.role));
            return;
        }

        const idInput = this.querySelector('#identifier');
        if (idInput) {
            idInput.focus();
        }
    }

    render() {
        return [
            h(
                'guest-layout',
                null,
            h(
                'div',
                { className: 'login-card-header' },
                // h('span', { className: 'login-badge-tag' }, 'FORM AUTENTIKASI'),
                h('h1', { className: 'login-card-title' }, 'Login'),
                h(
                    'p',
                    { className: 'login-card-subtitle' },
                    // 'Gunakan Username atau Email resmi yang telah didaftarkan oleh Admin Sistem.'
                )
            ),

            // Kotak Pesan Error / RateLimiter
            h(
                'div',
                {
                    id: 'login-error-banner',
                    className: 'login-alert-error',
                    role: 'alert',
                    style: { display: 'none' }
                },
                h('span', { className: 'login-alert-icon', 'aria-hidden': 'true' }, '⚠️'),
                h('span', { id: 'login-error-text' })
            ),

            // Form Login Utama
            h(
                'form',
                {
                    id: 'login-form',
                    onSubmit: (e) => this.#handleSubmit(e)
                },
                // Field Username / Email
                h(
                    'div',
                    { className: 'form-group' },
                    h(
                        'label',
                        { htmlFor: 'identifier', className: 'input-label' },
                        'Username atau Email'
                    ),
                    h('input', {
                        id: 'identifier',
                        type: 'text',
                        name: 'identifier',
                        className: 'text-input login-input',
                        // placeholder: 'Masukkan username atau email Anda',
                        autocomplete: 'username',
                        required: true
                    })
                ),

                // Field Password + Tombol Lupa Password + Show/Hide + Caps Lock
                h(
                    'div',
                    { className: 'form-group' },
                    h(
                        'div',
                        { className: 'login-label-row' },
                        h(
                            'label',
                            { htmlFor: 'password', className: 'input-label', style: { marginBottom: '0' } },
                            'Password'
                        ),
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'login-forgot-trigger',
                                onClick: () => {
                                    const modal = this.querySelector('#forgot-password-modal');
                                    if (modal) modal.open();
                                }
                            },
                            'Lupa Password?'
                        )
                    ),
                    h(
                        'div',
                        { className: 'password-field-wrapper' },
                        h('input', {
                            id: 'password',
                            type: 'password',
                            name: 'password',
                            className: 'text-input login-input password-input-field',
                            // placeholder: 'Masukkan password akun Anda',
                            autocomplete: 'current-password',
                            required: true,
                            onKeydown: (e) => this.#handleCapsLock(e),
                            onKeyup: (e) => this.#handleCapsLock(e),
                            onBlur: () => {
                                const warningEl = this.querySelector('#caps-lock-indicator');
                                if (warningEl) warningEl.style.display = 'none';
                            }
                        }),
                        h(
                            'button',
                            {
                                type: 'button',
                                id: 'btn-toggle-password',
                                className: 'password-toggle-btn',
                                'aria-label': 'Tampilkan atau sembunyikan password',
                                'aria-pressed': 'false',
                                onClick: () => this.#togglePasswordVisibility()
                            },
                            'Lihat'
                        )
                    ),
                    h(
                        'div',
                        {
                            id: 'caps-lock-indicator',
                            className: 'caps-lock-warning',
                            style: { display: 'none' }
                        },
                        h('span', { 'aria-hidden': 'true' }, '⇪'),
                        h('span', null, 'Caps Lock sedang aktif')
                    )
                ),

                // Baris Ingat Sesi
                h(
                    'div',
                    { className: 'form-group login-remember-row' },
                    h(
                        'label',
                        { className: 'checkbox-wrapper' },
                        h('input', {
                            type: 'checkbox',
                            name: 'remember',
                            className: 'checkbox-input'
                        }),
                        h('span', null, 'Tetap masuk pada perangkat ini')
                    )
                ),

                // Tombol Submit
                h(
                    'button',
                    {
                        type: 'submit',
                        id: 'btn-login-submit',
                        className: 'btn-saas-primary login-submit-btn'
                    },
                    'Masuk ke Sistem'
                )
            )
            ),

            // Modal Opsi 1: Di luar <guest-layout> agar position: fixed menempel penuh ke layar
            h(
                'app-modal',
                { id: 'forgot-password-modal' },
                h(
                    'div',
                    { className: 'forgot-modal-header' },
                    h('span', { className: 'login-badge-tag' }, 'PROSEDUR KEAMANAN AKUN'),
                    h(
                        'h3',
                        { style: { fontSize: '1.25rem', fontWeight: '800', color: 'var(--saas-text)', marginTop: '6px' } },
                        'Lupa Password atau Akun Terkunci?'
                    )
                ),
                h(
                    'p',
                    { style: { fontSize: '0.9rem', color: 'var(--saas-muted)', lineHeight: '1.6', marginBottom: '16px' } },
                    'Demi menjaga keamanan data inventaris gudang, sistem ini tidak membuka fitur reset password mandiri dari jaringan publik. Seluruh pengelolaan akun berada di bawah wewenang penuh Admin Sistem.'
                ),
                h(
                    'div',
                    { className: 'forgot-steps-box' },
                    h(
                        'div',
                        { className: 'forgot-step-item' },
                        h('span', { className: 'forgot-step-num' }, '1'),
                        h(
                            'div',
                            null,
                            h('strong', null, 'Hubungi Admin Sistem'),
                            h('p', null, 'Sampaikan permintaan reset password kepada Administrator Sistem yang bertugas.')
                        )
                    ),
                    h(
                        'div',
                        { className: 'forgot-step-item' },
                        h('span', { className: 'forgot-step-num' }, '2'),
                        h(
                            'div',
                            null,
                            h('strong', null, 'Sebutkan Identitas Akun'),
                            h('p', null, 'Informasikan Username atau Email akun Anda (Petugas Gudang / Pimpinan).')
                        )
                    ),
                    h(
                        'div',
                        { className: 'forgot-step-item' },
                        h('span', { className: 'forgot-step-num' }, '3'),
                        h(
                            'div',
                            null,
                            h('strong', null, 'Pembaruan melalui Menu Kelola Pengguna'),
                            h('p', null, 'Admin akan masuk ke menu Kelola Pengguna → klik Edit pada akun Anda → mengatur password baru.')
                        )
                    )
                ),
                h(
                    'div',
                    { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '20px' } },
                    h(
                        'button',
                        {
                            type: 'button',
                            className: 'btn-saas-primary',
                            onClick: () => {
                                const modal = this.querySelector('#forgot-password-modal');
                                if (modal) modal.close();
                            }
                        },
                        'Mengerti & Tutup'
                    )
                )
            )
        ];
    }
}

if (!customElements.get('page-login')) {
    customElements.define('page-login', LoginPage);
}
