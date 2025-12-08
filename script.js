 document.addEventListener('DOMContentLoaded', () => {
        const docEl = document.documentElement;
        const header = document.querySelector('.header');
        const body = document.body;

     const burger = document.getElementById("burger");
     const nav = document.getElementById("nav");

     if (burger && nav) {
         burger.addEventListener("click", () => {
             nav.classList.toggle("nav--open");
         });

         nav.querySelectorAll("a").forEach((link) => {
             link.addEventListener("click", () => {
                 nav.classList.remove("nav--open");
             });
         });
     }
        const headerAuth = document.querySelector('.header__auth');
        const navNotifyPlaceholder = document.querySelector('#nav-notifications-placeholder');

        const notifyBtn = document.querySelector('#notify-btn');
        const notifyIcon = notifyBtn ? notifyBtn.querySelector('.notify-btn__icon') : null;
        const notificationsPanel = document.querySelector('#notifications');
        const notificationsClose = document.querySelector('#notifications-close');

        const scrollTopLink = document.querySelector('#scroll-top');

        const tabs = document.querySelectorAll('.tabs__btn');
        const matches = document.querySelectorAll('.match-card');
        const registrationForm = document.querySelector('#registration-form');
        const contactForm = document.querySelector('#contact-form');


        // ===== 2. Перемещение кнопки уведомлений в бургер на мобилке =====
        function updateNotifyPlacement() {
            if (!notifyBtn || !navNotifyPlaceholder || !headerAuth) return;

            if (window.innerWidth <= 768) {
                // переносим колокольчик в меню
                if (!navNotifyPlaceholder.contains(notifyBtn)) {
                    navNotifyPlaceholder.appendChild(notifyBtn);
                }
            } else {
                // возвращаем в шапку
                if (!headerAuth.contains(notifyBtn)) {
                    headerAuth.insertBefore(notifyBtn, headerAuth.firstChild);
                }
            }
        }

        window.addEventListener('resize', updateNotifyPlacement);
        updateNotifyPlacement();

        // ===== 3. JS‑анимация колокольчика (практика 14: JS‑анимации) =====
        let notifyPulseId = null;
        let pulseAngle = 0;

        function startNotifyPulse() {
            if (!notifyIcon || notifyPulseId !== null) return;

            const amplitude = 0.07; // «размах» пульсации
            const baseScale = 1;

            function frame() {
                pulseAngle += 0.12;
                const scale = baseScale + Math.sin(pulseAngle) * amplitude;
                notifyIcon.style.transform = `scale(${scale})`;
                notifyPulseId = requestAnimationFrame(frame);
            }

            notifyPulseId = requestAnimationFrame(frame);
        }

        function stopNotifyPulse() {
            if (!notifyIcon) return;
            if (notifyPulseId !== null) {
                cancelAnimationFrame(notifyPulseId);
                notifyPulseId = null;
            }
            notifyIcon.style.transform = '';
        }

        // запускаем пульсацию, если есть непросмотренные уведомления
        if (notifyBtn && notifyBtn.classList.contains('notify-btn--has-unread')) {
            startNotifyPulse();
        }

        // ===== 4. Панель уведомлений + кастомное событие (практика 14) =====
        function openNotifications() {
            if (!notificationsPanel) return;
            notificationsPanel.classList.add('notifications--open');

            if (notifyBtn) {
                notifyBtn.classList.remove('notify-btn--has-unread');
            }
            stopNotifyPulse();

            // пользовательское событие — просто как пример
            document.dispatchEvent(
                new CustomEvent('betpro:notificationsOpened', {
                    detail: { openedAt: new Date().toISOString() }
                })
            );
        }

        function closeNotifications() {
            notificationsPanel && notificationsPanel.classList.remove('notifications--open');
        }

        notifyBtn &&
        notifyBtn.addEventListener('click', () => {
            if (!notificationsPanel) return;
            const isOpen = notificationsPanel.classList.contains('notifications--open');
            if (isOpen) {
                closeNotifications();
            } else {
                openNotifications();
            }
        });

        notificationsClose &&
        notificationsClose.addEventListener('click', closeNotifications);

        // закрытие по клику вне панели
        document.addEventListener('click', (evt) => {
            if (!notificationsPanel || !notifyBtn) return;
            if (!notificationsPanel.classList.contains('notifications--open')) return;

            const target = evt.target;
            if (!notificationsPanel.contains(target) && !notifyBtn.contains(target)) {
                closeNotifications();
            }
        });

        // ===== 5. Работа с прокруткой и размерами окна (практика 13) =====

        // добавляем тень шапке после прокрутки
        function updateScrollState() {
            const scrolled = window.pageYOffset || docEl.scrollTop;
            const viewportHeight = docEl.clientHeight;

            if (header) {
                if (scrolled > 10) {
                    header.classList.add('header--scrolled');
                } else {
                    header.classList.remove('header--scrolled');
                }
            }

            // показываем ссылку «Наверх», когда прокрутили больше половины экрана
            if (scrollTopLink) {
                if (scrolled > viewportHeight / 2) {
                    scrollTopLink.classList.add('footer__up--visible');
                } else {
                    scrollTopLink.classList.remove('footer__up--visible');
                }
            }
        }

        window.addEventListener('scroll', updateScrollState);
        updateScrollState();

        // Плавный скролл наверх вручную через requestAnimationFrame
        if (scrollTopLink) {
            scrollTopLink.addEventListener('click', (event) => {
                // отменяем действие браузера по умолчанию (практика 14 — preventDefault)
                event.preventDefault();

                const startY = window.pageYOffset || docEl.scrollTop;
                const duration = 600; // мс
                const startTime = performance.now();

                function scrollFrame(currentTime) {
                    const time = Math.min(1, (currentTime - startTime) / duration);
                    const eased = 1 - Math.pow(1 - time, 3); // easeOutCubic
                    const newY = startY * (1 - eased);

                    window.scrollTo(0, newY);

                    if (time < 1) {
                        requestAnimationFrame(scrollFrame);
                    }
                }

                if (startY > 0) {
                    requestAnimationFrame(scrollFrame);
                }
            });
        }

        // ===== 6. Фильтр событий на странице Live (табы) =====
        if (tabs.length && matches.length) {
            tabs.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const filter = btn.dataset.filter || 'all';

                    tabs.forEach((b) => b.classList.remove('tabs__btn--active'));
                    btn.classList.add('tabs__btn--active');

                    matches.forEach((card) => {
                        const sport = card.dataset.sport;
                        if (filter === 'all' || filter === sport) {
                            card.classList.remove('match-card--hidden');
                        } else {
                            card.classList.add('match-card--hidden');
                        }
                    });
                });
            });
        }

        // ===== 7. Валидация формы регистрации =====
        if (registrationForm) {
            registrationForm.addEventListener('submit', (event) => {
                event.preventDefault();

                let isValid = true;

                function setError(id, message) {
                    const field = registrationForm.querySelector('#' + id);
                    const errorEl = registrationForm.querySelector(
                        `[data-error-for="${id}"]`
                    );
                    if (!field || !errorEl) return;

                    if (message) {
                        isValid = false;
                        field.classList.add('field--error');
                        errorEl.textContent = message;
                    } else {
                        field.classList.remove('field--error');
                        errorEl.textContent = '';
                    }
                }

                const email = registrationForm.querySelector('#reg-email');
                const login = registrationForm.querySelector('#reg-login');
                const password = registrationForm.querySelector('#reg-password');
                const age = registrationForm.querySelector('#reg-age');
                const rules = registrationForm.querySelector('#reg-rules');

                // простая проверка email
                if (!email.value.trim()) {
                    setError('reg-email', 'Укажите e‑mail.');
                } else if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
                    setError('reg-email', 'Некорректный формат e‑mail.');
                } else {
                    setError('reg-email', '');
                }

                if (!login.value.trim()) {
                    setError('reg-login', 'Укажите логин.');
                } else if (login.value.trim().length < 3) {
                    setError('reg-login', 'Логин должен быть не короче 3 символов.');
                } else {
                    setError('reg-login', '');
                }

                if (!password.value) {
                    setError('reg-password', 'Укажите пароль.');
                } else if (password.value.length < 6) {
                    setError('reg-password', 'Пароль должен быть не короче 6 символов.');
                } else {
                    setError('reg-password', '');
                }

                const ageValue = parseInt(age.value, 10);
                if (!age.value) {
                    setError('reg-age', 'Укажите возраст.');
                } else if (Number.isNaN(ageValue) || ageValue < 18) {
                    setError('reg-age', 'Ставки доступны только пользователям 18+. ');
                } else {
                    setError('reg-age', '');
                }

                const rulesError = registrationForm.querySelector(
                    '[data-error-for="reg-rules"]'
                );
                if (!rules.checked) {
                    isValid = false;
                    rulesError.textContent = 'Необходимо подтвердить согласие с правилами.';
                } else {
                    rulesError.textContent = '';
                }

                if (isValid) {
                    alert('Регистрация успешно отправлена. В ближайшее время с вами свяжется BetPro.');
                    registrationForm.reset();
                }
            });
        }

        // ===== 8. Обратная связь на странице контактов =====
        if (contactForm) {
            contactForm.addEventListener('submit', (event) => {
                event.preventDefault();
                const name = contactForm.querySelector('#contact-name');
                const message = contactForm.querySelector('#contact-message');

                if (!name.value.trim() || !message.value.trim()) {
                    alert('Пожалуйста, заполните имя и сообщение.');
                    return;
                }

                alert('Сообщение отправлено. Поддержка BetPro ответит вам по указанным данным.');
                contactForm.reset();
            });
        }
    });
