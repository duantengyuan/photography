(() => {
    const locales = window.photographyLocales ?? {};
    const storageKey = 'photography.language';
    let storedLanguage;
    try {
        storedLanguage = localStorage.getItem(storageKey);
    } catch {
        // Language switching also works when browser storage is disabled.
    }
    const preferredLanguage = navigator.language.toLowerCase().startsWith('en') ? 'en' : 'zh-CN';
    let language = Object.hasOwn(locales, storedLanguage) ? storedLanguage : preferredLanguage;

    function translate(key, fallback = key) {
        return locales[language]?.[key] ?? locales.en?.[key] ?? fallback;
    }

    function setLanguage(nextLanguage) {
        if (!Object.hasOwn(locales, nextLanguage)) return;
        language = nextLanguage;
        document.documentElement.lang = language;
        document.querySelectorAll('[data-i18n]').forEach(element => {
            element.textContent = translate(element.dataset.i18n, element.textContent);
        });
        for (const attribute of ['alt', 'aria-label', 'content']) {
            document.querySelectorAll(`[data-i18n-${attribute}]`).forEach(element => {
                element.setAttribute(attribute, translate(element.getAttribute(`data-i18n-${attribute}`), element.getAttribute(attribute)));
            });
        }
        document.querySelectorAll('[data-language]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.language === language));
        });
        try {
            localStorage.setItem(storageKey, language);
        } catch {
            // Keep the current choice in memory if persistence is unavailable.
        }
        document.dispatchEvent(new Event('languagechange'));
    }

    document.querySelectorAll('[data-language]').forEach(button => {
        button.addEventListener('click', () => setLanguage(button.dataset.language));
    });
    window.photographyI18n = { translate };
    setLanguage(language);
})();
