/**
 * Native Motion Engine (60 FPS GPU-Accelerated Scroll Reveal, Mouse Spotlight, & Animated Counter)
 * resources/js/core/motion.js
 */

export class MotionEngine {
    /**
     * Pasang observer animasi deklaratif pada elemen komponen dan kembalikan fungsi cleanup
     */
    static attach(root) {
        if (!root) return () => {};

        const cleanups = [];

        // 1. Scroll-Triggered Reveal & Counter dengan IntersectionObserver
        const animatedNodes = root.querySelectorAll('[data-animate], [data-counter]');
        if (animatedNodes.length > 0 && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        el.classList.add('is-visible');

                        if (el.hasAttribute('data-counter') && !el.dataset.counted) {
                            el.dataset.counted = 'true';
                            this.animateCounter(el);
                        }
                    }
                });
            }, {
                threshold: 0.14,
                rootMargin: '0px 0px -40px 0px'
            });

            animatedNodes.forEach(node => observer.observe(node));
            cleanups.push(() => observer.disconnect());
        } else {
            animatedNodes.forEach(node => node.classList.add('is-visible'));
        }

        // 2. Mouse-Tracking Radial Spotlight pada Kartu ([data-spotlight])
        const spotlightCards = root.querySelectorAll('[data-spotlight]');
        spotlightCards.forEach(card => {
            const onMove = (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            };
            card.addEventListener('mousemove', onMove, { passive: true });
            cleanups.push(() => card.removeEventListener('mousemove', onMove));
        });

        return () => {
            cleanups.forEach(fn => fn());
        };
    }

    /**
     * Animasi perhitungan angka halus menggunakan requestAnimationFrame
     */
    static animateCounter(el) {
        const target = Number(el.getAttribute('data-counter') || 0);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1400;
        const startTime = performance.now();

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = `${current}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(step);
    }
}
