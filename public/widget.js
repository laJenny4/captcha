    (function () {
        'use strict';
        //const API_BASE = 'http://localhost:3000';
        const API_BASE = 'https://captcha-ruby.vercel.app';
        const RECAPTCHA_SITE_KEY = "6LdCAWcsAAAAAOD7Dfazemnv6nGHTGj3i1tVsETc";
        const scripts = document.getElementsByTagName('script');
        const currentScript = scripts[scripts.length - 1];
        const scriptSrc = currentScript.src || currentScript.getAttribute('src');

        if (!scriptSrc) {
            console.error('AdTracker: No se pudo obtener el src del script');
            return;
        }

        const urlParams = new URLSearchParams(scriptSrc.split('?')[1]);
        const clientId = urlParams.get('id');

        if (!clientId) {
            console.error('AdTracker: ID de cliente no proporcionado');
            return;
        }

        console.log('AdTracker: Inicializado para cliente', clientId);

        let currentVisitId = null;
        let hadFocus = false;
        const recaptchaScript = document.createElement('script');
        recaptchaScript.src = 'https://www.google.com/recaptcha/api.js?render=' + RECAPTCHA_SITE_KEY;
        document.head.appendChild(recaptchaScript);
        window.addEventListener('focus', function () {
            hadFocus = true;
        });

        recaptchaScript.onload = function () {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', iniciarTracking);
            } else {
                iniciarTracking();
            }
        };

        function iniciarTracking() {
            grecaptcha.ready(function () {
                grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'visit_page' })
                    .then(function (token) {
                        registrarVisita(token);
                    })
                    .catch(function (error) {
                        console.error('AdTracker: Error en reCAPTCHA', error);
                    });
            });
        }

        function registrarVisita(token) {
            const visitData = {
                clientId: clientId,
                pageUrl: window.location.href,
                pageTitle: document.title,
                referrer: document.referrer,
                recaptchaToken: token,
                userAgent: navigator.userAgent,
            };

            fetch(API_BASE + '/api/registrar-visita', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(visitData),
            })
                .then(function (response) { return response.json(); })
                .then(function (data) {
                    if (data.success) {
                        console.log('AdTracker: Visita registrada', data);
                        currentVisitId = data.visitId;
                        trackearComportamiento();
                    } else {
                        console.warn('AdTracker: Visita rechazada', data.error);
                    }
                })
                .catch(function (error) {
                    console.error('AdTracker: Error al registrar visita', error);
                });
        }

        function trackearComportamiento() {
            const startTime = Date.now();
            let scrollDepth = 0;
            let mouseMovements = 0;
            let clicks = 0;

            if (document.hasFocus()) hadFocus = true;

            window.addEventListener('scroll', function () {
                const depth = ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100;
                scrollDepth = Math.max(scrollDepth, depth);
            });

            let lastMove = 0;
            document.addEventListener('mousemove', function () {
                const now = Date.now();
                if (now - lastMove > 100) {
                    mouseMovements++;
                    lastMove = now;
                }
            });

            document.addEventListener('click', function () {
                clicks++;
            });

            window.addEventListener('beforeunload', function () {
                if (!currentVisitId) return;

                const behaviorData = {
                    visitId: currentVisitId,
                    clientId: clientId,
                    pageUrl: window.location.href,
                    timeOnPage: Math.floor((Date.now() - startTime) / 1000),
                    scrollDepth: Math.floor(scrollDepth),
                    mouseMovements: mouseMovements,
                    clicks: clicks,
                    hadFocus: hadFocus,
                };

                navigator.sendBeacon(
                    API_BASE + '/api/comportamiento',
                    JSON.stringify(behaviorData)
                );
            });
        }

    })();
