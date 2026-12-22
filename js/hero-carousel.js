(() => {
    const hero = document.querySelector('.hero-carousel');
    if (!hero) return;
    const slides = [...hero.querySelectorAll('.hero-slide')];
    const controls = hero.querySelector('.hero-controls');
    const dots = [...hero.querySelectorAll('.hero-dot')];
    const playback = hero.querySelector('.hero-playback');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const failedSlides = new Set();
    let current = 0;
    let requested = 0;
    let requestVersion = 0;
    let timer;
    let playing = !reducedMotion.matches;
    let inView = true;
    let hovered = false;
    let focused = false;

    function updatePlayback() {
        const key = playing ? 'hero.pause' : 'hero.play';
        playback.dataset.i18nAriaLabel = key;
        playback.setAttribute('aria-label', window.photographyI18n.translate(key));
        playback.classList.toggle('is-paused', !playing);
    }

    function schedule() {
        window.clearTimeout(timer);
        if (playing && inView && !hovered && !focused && !document.hidden &&
            failedSlides.size < slides.length - 1) {
            timer = window.setTimeout(() => showSlide(nextIndex(1)), 6000);
        }
    }

    function nextIndex(direction) {
        let index = requested;
        for (let attempt = 0; attempt < slides.length; attempt++) {
            index = (index + direction + slides.length) % slides.length;
            if (!failedSlides.has(index)) return index;
        }
        return current;
    }

    async function showSlide(index) {
        window.clearTimeout(timer);
        requested = index;
        const version = ++requestVersion;
        const image = slides[index];
        try {
            if (!image.getAttribute('src')) image.src = image.dataset.src;
            // Keep the current photograph visible until the next one can render.
            await image.decode();
            if (version !== requestVersion) return;
            current = index;
            slides.forEach((slide, position) => {
                slide.classList.toggle('is-active', position === current);
                slide.setAttribute('aria-hidden', String(position !== current));
                dots[position].setAttribute('aria-current', String(position === current));
            });
        } catch {
            failedSlides.add(index);
            dots[index].disabled = true;
            if (version === requestVersion) requested = current;
        } finally {
            if (version === requestVersion) schedule();
        }
    }

    function pause() {
        playing = false;
        requested = current;
        requestVersion++;
        updatePlayback();
        schedule();
    }

    function selectSlide(index) {
        pause();
        showSlide(index);
    }

    hero.querySelector('.hero-previous').addEventListener('click', () => {
        const index = nextIndex(-1);
        selectSlide(index);
    });
    hero.querySelector('.hero-next').addEventListener('click', () => {
        const index = nextIndex(1);
        selectSlide(index);
    });
    dots.forEach((dot, index) => dot.addEventListener('click', () => selectSlide(index)));
    playback.addEventListener('click', () => {
        if (playing) pause();
        else {
            playing = true;
            // An explicit Play action also works while its button keeps focus.
            focused = false;
            hovered = false;
            updatePlayback();
            schedule();
        }
    });
    controls.addEventListener('keydown', event => {
        let index;
        if (event.key === 'ArrowLeft') index = nextIndex(-1);
        if (event.key === 'ArrowRight') index = nextIndex(1);
        if (event.key === 'Home') index = 0;
        if (event.key === 'End') index = slides.length - 1;
        if (index === undefined) return;
        event.preventDefault();
        selectSlide(index);
        dots[index].focus();
    });

    hero.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        hovered = true;
        schedule();
    });
    hero.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;
        hovered = false;
        schedule();
    });
    hero.addEventListener('focusin', () => {
        focused = true;
        schedule();
    });
    hero.addEventListener('focusout', event => {
        focused = hero.contains(event.relatedTarget);
        schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('languagechange', updatePlayback);
    reducedMotion.addEventListener('change', event => {
        if (event.matches) pause();
    });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            inView = entries[0].isIntersecting;
            schedule();
        }, { threshold: 0.1 }).observe(hero);
    }

    let touchStart;
    hero.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch' || event.target.closest('button, a')) return;
        touchStart = { x: event.clientX, y: event.clientY };
    });
    hero.addEventListener('pointerup', event => {
        if (!touchStart || event.pointerType !== 'touch') return;
        const deltaX = event.clientX - touchStart.x;
        const deltaY = event.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
            selectSlide(nextIndex(deltaX < 0 ? 1 : -1));
        }
    });
    hero.addEventListener('pointercancel', () => { touchStart = null; });

    controls.hidden = false;
    updatePlayback();
    schedule();
})();
