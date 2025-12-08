// script.js — логика BetPro

document.addEventListener('DOMContentLoaded', () => {
    const docEl = document.documentElement;
    const body = document.body;
    const header = document.querySelector('.header');

    const burger = document.querySelector('#burger');
    const nav = document.querySelector('#nav');

    const notifyButtons = document.querySelectorAll('.notify-btn');
    const notificationsPanel = document.querySelector('#notifications');
    const notificationsClose = document.querySelector('#notifications-close');

    const scrollTopLink = document.querySelector('#scroll-top');

    const tabs = document.querySelectorAll('.tabs__btn');
    const matches = document.querySelectorAll('.match-card');

    const registrationForm = document.querySelector('#registration-form');
    const contactForm = document.querySelector('#contact-form');

    // =========================
    // 1. Бургер-меню
    // =========================
    if (burger && nav) {
        const closeMenu = () => {
            body.classList.remove('menu-open');
            burger.classList.remove('burger--active');
            nav.classList.remove('nav--open');
        };

        burger.addEventListener('click', () => {
            const isOpen = !body.classList.contains('menu-open');
            body.classList.toggle('menu-open', isOpen);
            burger.classList.toggle('burger--active', isOpen);
            nav.classList.toggle('nav--open', isOpen);
        });

        // Закрываем меню при клике по ссылке в нём
        nav.addEventListener('click', (evt) => {
            const link = evt.target.closest('a');
            if (!link) return;
            if (body.classList.contains('menu-open')) {
                closeMenu();
            }
        });

        // Закрытие меню по Escape
        document.addEventListener('keydown', (evt) => {
            if (evt.key === 'Escape') {
                if (body.classList.contains('menu-open')) {
                    closeMenu();
                }
            }
        });
    }

    // =========================
    // 2. Уведомления и анимация колокольчика
    // =========================
    let notifyIcon = null;
    if (notifyButtons.length) {
        // для анимации берём иконку из первой кнопки (они одинаковые)
        notifyIcon = notifyButtons[0].querySelector('.notify-btn__icon');
    }

    let notifyPulseId = null;
    let pulseAngle = 0;

    function startNotifyPulse() {
        if (!notifyIcon || notifyPulseId !== null) return;

        const amplitude = 0.07;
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

    function openNotifications() {
        if (!notificationsPanel) return;
        notificationsPanel.classList.add('notifications--open');

        // снимаем индикаторы "непрочитано" со всех кнопок
        notifyButtons.forEach((btn) =>
            btn.classList.remove('notify-btn--has-unread')
        );
        stopNotifyPulse();

        // пример пользовательского события
        document.dispatchEvent(
            new CustomEvent('betpro:notificationsOpened', {
                detail: { openedAt: new Date().toISOString() }
            })
        );
    }

    function closeNotifications() {
        if (!notificationsPanel) return;
        notificationsPanel.classList.remove('notifications--open');
    }

    // Клик по любой кнопке уведомлений (десктоп + мобилка)
    if (notifyButtons.length && notificationsPanel) {
        notifyButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const isOpen = notificationsPanel.classList.contains(
                    'notifications--open'
                );
                if (isOpen) {
                    closeNotifications();
                } else {
                    openNotifications();
                }
            });
        });
    }

    // Кнопка "закрыть" в панели уведомлений
    if (notificationsClose) {
        notificationsClose.addEventListener('click', closeNotifications);
    }

    // Закрытие уведомлений по клику вне панели
    document.addEventListener('click', (evt) => {
        if (!notificationsPanel || !notifyButtons.length) return;
        if (!notificationsPanel.classList.contains('notifications--open')) return;

        const target = evt.target;
        const clickedOnBell = Array.from(notifyButtons).some((btn) =>
            btn.contains(target)
        );

        if (!notificationsPanel.contains(target) && !clickedOnBell) {
            closeNotifications();
        }
    });

    // Запуск пульсации, если есть хоть один непрочитанный
    if (
        notifyButtons.length &&
        Array.from(notifyButtons).some((btn) =>
            btn.classList.contains('notify-btn--has-unread')
        )
    ) {
        startNotifyPulse();
    }

    // =========================
    // 3. Реакция на прокрутку: шапка + кнопка "Наверх"
    // =========================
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

    // Плавная прокрутка наверх по ссылке "Наверх"
    if (scrollTopLink) {
        scrollTopLink.addEventListener('click', (event) => {
            event.preventDefault(); // не прыгаем мгновенно по якорю

            const startY = window.pageYOffset || docEl.scrollTop;
            const duration = 600;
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

    // =========================
    // 4. Табы и фильтр матчей на странице Live
    // =========================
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

    // =========================
    // 5. Валидация формы регистрации
    // =========================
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

            // email
            if (!email.value.trim()) {
                setError('reg-email', 'Укажите e-mail.');
            } else if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
                setError('reg-email', 'Некорректный формат e-mail.');
            } else {
                setError('reg-email', '');
            }

            // логин
            if (!login.value.trim()) {
                setError('reg-login', 'Укажите логин.');
            } else if (login.value.trim().length < 3) {
                setError('reg-login', 'Логин должен быть не короче 3 символов.');
            } else {
                setError('reg-login', '');
            }

            // пароль
            if (!password.value) {
                setError('reg-password', 'Укажите пароль.');
            } else if (password.value.length < 6) {
                setError('reg-password', 'Пароль должен быть не короче 6 символов.');
            } else {
                setError('reg-password', '');
            }

            // возраст
            const ageValue = parseInt(age.value, 10);
            if (!age.value) {
                setError('reg-age', 'Укажите возраст.');
            } else if (Number.isNaN(ageValue) || ageValue < 18) {
                setError('reg-age', 'Ставки доступны только пользователям 18+.');
            } else {
                setError('reg-age', '');
            }

            // чекбокс
            const rulesError = registrationForm.querySelector(
                '[data-error-for="reg-rules"]'
            );
            if (!rules.checked) {
                isValid = false;
                if (rulesError) {
                    rulesError.textContent =
                        'Необходимо подтвердить согласие с правилами.';
                }
            } else if (rulesError) {
                rulesError.textContent = '';
            }

            if (isValid) {
                alert(
                    'Регистрация успешно отправлена. В ближайшее время с вами свяжется BetPro.'
                );
                registrationForm.reset();
            }
        });
    }

    // =========================
    // 6. Форма контактов
    // =========================
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = contactForm.querySelector('#contact-name');
            const message = contactForm.querySelector('#contact-message');

            if (!name.value.trim() || !message.value.trim()) {
                alert('Пожалуйста, заполните имя и сообщение.');
                return;
            }

            alert(
                'Сообщение отправлено. Поддержка BetPro ответит вам по указанным данным.'
            );
            contactForm.reset();
        });
    }
});
