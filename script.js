// Общий скрипт для всех страниц BetPro
document.addEventListener("DOMContentLoaded", () => {
    /* Бургер-меню */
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

    /* Уведомления: перенос кнопки и панель */
    const notifyBtn = document.getElementById("notify-btn");
    const headerAuth = document.querySelector(".header__auth");
    const navPlaceholder = document.getElementById("nav-notifications-placeholder");
    const notificationsPanel = document.getElementById("notifications");
    const notificationsClose = document.getElementById("notifications-close");

    function placeNotifyBtn() {
        if (!notifyBtn || !headerAuth || !navPlaceholder) return;
        const isMobile = window.matchMedia("(max-width: 768px)").matches;

        if (isMobile) {
            if (!navPlaceholder.contains(notifyBtn)) {
                navPlaceholder.appendChild(notifyBtn);
            }
        } else {
            if (!headerAuth.contains(notifyBtn)) {
                headerAuth.prepend(notifyBtn);
            }
        }
    }

    placeNotifyBtn();
    window.addEventListener("resize", placeNotifyBtn);

    function openNotifications() {
        if (!notificationsPanel) return;
        notificationsPanel.classList.add("notifications--open");
        if (notifyBtn) {
            notifyBtn.classList.remove("notify-btn--has-unread");
        }
    }

    function closeNotifications() {
        if (!notificationsPanel) return;
        notificationsPanel.classList.remove("notifications--open");
    }

    if (notifyBtn && notificationsPanel) {
        notifyBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (notificationsPanel.classList.contains("notifications--open")) {
                closeNotifications();
            } else {
                openNotifications();
            }
        });
    }

    if (notificationsClose) {
        notificationsClose.addEventListener("click", (e) => {
            e.stopPropagation();
            closeNotifications();
        });
    }

    document.addEventListener("click", (e) => {
        if (!notificationsPanel) return;
        if (!notificationsPanel.classList.contains("notifications--open")) return;

        const target = e.target;
        const clickedInside = notificationsPanel.contains(target);
        const clickedButton =
            notifyBtn && (notifyBtn === target || notifyBtn.contains(target));

        if (!clickedInside && !clickedButton) {
            closeNotifications();
        }
    });

    /* Фильтр матчей по виду спорта (live.html) */
    const filterButtons = document.querySelectorAll(".tabs__btn");
    const matchCards = document.querySelectorAll(".match-card");

    if (filterButtons.length && matchCards.length) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.dataset.filter || "all";

                filterButtons.forEach((b) => b.classList.remove("tabs__btn--active"));
                btn.classList.add("tabs__btn--active");

                matchCards.forEach((card) => {
                    const sport = card.dataset.sport;
                    if (filter === "all" || sport === filter) {
                        card.classList.remove("match-card--hidden");
                    } else {
                        card.classList.add("match-card--hidden");
                    }
                });
            });
        });
    }

    /* Модальное окно ставки (live.html) */
    const betModal = document.getElementById("bet-modal");
    const betModalOverlay = document.getElementById("bet-modal-overlay");
    const betModalClose = document.getElementById("bet-modal-close");

    const betSelectionEl = document.getElementById("bet-modal-selection");
    const betOddEl = document.getElementById("bet-modal-odd");
    const betStakeInput = document.getElementById("bet-modal-stake");
    const betPotentialEl = document.getElementById("bet-modal-potential");
    const betForm = document.getElementById("bet-form");

    function openBetModal(selection, odd) {
        if (!betModal) return;
        const safeOdd = !isNaN(odd) ? odd : 1;

        betModal.classList.add("modal--open");
        betModal.setAttribute("aria-hidden", "false");

        if (betSelectionEl) betSelectionEl.textContent = selection;
        if (betOddEl) betOddEl.value = safeOdd.toFixed(2);
        if (betStakeInput) {
            betStakeInput.value = "";
            betStakeInput.focus();
        }
        if (betPotentialEl) betPotentialEl.value = "";
    }

    function closeBetModal() {
        if (!betModal) return;
        betModal.classList.remove("modal--open");
        betModal.setAttribute("aria-hidden", "true");
    }

    if (betModalOverlay) {
        betModalOverlay.addEventListener("click", closeBetModal);
    }
    if (betModalClose) {
        betModalClose.addEventListener("click", closeBetModal);
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeBetModal();
        }
    });

    document.querySelectorAll(".match-card__bet").forEach((btn) => {
        btn.addEventListener("click", () => {
            const selection = btn.dataset.selection || "Неизвестное событие";
            const odd = parseFloat(btn.dataset.odd || "1");
            openBetModal(selection, odd);
        });
    });

    function updatePotential() {
        if (!betOddEl || !betStakeInput || !betPotentialEl) return;
        const odd = parseFloat((betOddEl.value || "").replace(",", "."));
        const stake = parseFloat(betStakeInput.value);
        if (!isNaN(odd) && !isNaN(stake) && stake > 0) {
            const win = odd * stake;
            betPotentialEl.value = win.toFixed(2);
        } else {
            betPotentialEl.value = "";
        }
    }

    if (betStakeInput) {
        betStakeInput.addEventListener("input", updatePotential);
    }

    if (betForm) {
        betForm.addEventListener("submit", (e) => {
            e.preventDefault();
            updatePotential();
            if (!betStakeInput || !betPotentialEl) return;

            if (!betStakeInput.value || parseFloat(betStakeInput.value) <= 0) {
                alert("Укажите корректную сумму ставки.");
                return;
            }

            alert(
                "Ставка оформлена!\n\n" +
                "Сумма: " +
                betStakeInput.value +
                "\n" +
                "Потенциальный выигрыш: " +
                (betPotentialEl.value || "—") +
                "."
            );
            closeBetModal();
        });
    }

    /* Валидация формы регистрации (register.html) */
    const regForm = document.getElementById("registration-form");
    if (regForm) {
        regForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = document.getElementById("reg-email");
            const login = document.getElementById("reg-login");
            const password = document.getElementById("reg-password");
            const age = document.getElementById("reg-age");
            const rules = document.getElementById("reg-rules");

            let isValid = true;

            function setError(input, message) {
                if (!input) return;
                const id = input.id;
                const errorEl = regForm.querySelector(`[data-error-for="${id}"]`);
                if (errorEl) {
                    errorEl.textContent = message || "";
                }
                if (message) {
                    isValid = false;
                }
            }

            ["reg-email", "reg-login", "reg-password", "reg-age", "reg-rules"].forEach(
                (id) => {
                    const errorEl = regForm.querySelector(`[data-error-for="${id}"]`);
                    if (errorEl) errorEl.textContent = "";
                }
            );

            if (email) {
                if (!email.value.trim()) {
                    setError(email, "Введите e‑mail.");
                } else if (!email.value.includes("@")) {
                    setError(email, "Некорректный e‑mail.");
                }
            }

            if (login) {
                if (!login.value.trim()) {
                    setError(login, "Введите логин.");
                } else if (login.value.trim().length < 3) {
                    setError(login, "Минимум 3 символа.");
                }
            }

            if (password) {
                if (!password.value) {
                    setError(password, "Введите пароль.");
                } else if (password.value.length < 6) {
                    setError(password, "Минимум 6 символов.");
                }
            }

            if (age) {
                const ageValue = parseInt(age.value, 10);
                if (!age.value) {
                    setError(age, "Укажите возраст.");
                } else if (isNaN(ageValue) || ageValue < 18) {
                    setError(age, "Только для пользователей 18+.");
                }
            }

            if (rules && !rules.checked) {
                const errorEl = regForm.querySelector('[data-error-for="reg-rules"]');
                if (errorEl) {
                    errorEl.textContent = "Необходимо согласие с правилами.";
                }
                isValid = false;
            }

            if (!isValid) return;

            alert("Аккаунт BetPro успешно создан.");
            regForm.reset();
        });
    }

    /* Форма обратной связи (contacts.html) */
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("contact-name");
            const message = document.getElementById("contact-message");
            if (!name || !message) return;
            if (!name.value.trim() || !message.value.trim()) {
                alert("Заполните имя и сообщение.");
                return;
            }

            alert("Спасибо за сообщение, " + name.value + "!");
            contactForm.reset();
        });
    }

    /* Кнопка "Наверх" */
    const scrollTopBtn = document.getElementById("scroll-top");
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener("click", (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
});