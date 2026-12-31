const navigation = document.querySelector('nav');
const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');
const translate = key => window.photographyI18n.translate(key);

function updateNavigation() {
    navigation.classList.toggle('scrolled', window.scrollY > 100);
}
window.addEventListener('scroll', updateNavigation, { passive: true });
updateNavigation();

function closeNavigation() {
    navLinks.classList.remove('nav-active');
    burger.classList.remove('toggle');
    burger.setAttribute('aria-expanded', 'false');
}

burger.addEventListener('click', () => {
    const expanded = burger.getAttribute('aria-expanded') !== 'true';
    navLinks.classList.toggle('nav-active', expanded);
    burger.classList.toggle('toggle', expanded);
    burger.setAttribute('aria-expanded', String(expanded));
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNavigation();
});

const aboutTabs = document.querySelector('.about-tabs');
const aboutTabButtons = [...aboutTabs.querySelectorAll('button')];
const aboutPanels = aboutTabButtons.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
const aboutMobile = matchMedia('(max-width: 768px)');
let activeAboutTab = 0;

function updateAboutTabs() {
    const enabled = aboutMobile.matches;
    aboutTabs.hidden = !enabled;
    aboutTabButtons.forEach((tab, index) => {
        const selected = index === activeAboutTab;
        const panel = aboutPanels[index];
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panel.hidden = enabled && !selected;
        if (enabled) {
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', tab.id);
            panel.tabIndex = 0;
        } else {
            panel.removeAttribute('role');
            panel.removeAttribute('aria-labelledby');
            panel.removeAttribute('tabindex');
        }
    });
}

aboutTabButtons.forEach((tab, index) => {
    tab.addEventListener('click', () => {
        activeAboutTab = index;
        updateAboutTabs();
    });
});
aboutTabs.addEventListener('keydown', event => {
    const count = aboutTabButtons.length;
    const destinations = {
        ArrowLeft: (activeAboutTab + count - 1) % count,
        ArrowRight: (activeAboutTab + 1) % count,
        Home: 0,
        End: count - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    activeAboutTab = destinations[event.key];
    updateAboutTabs();
    aboutTabButtons[activeAboutTab].focus();
});
aboutMobile.addEventListener('change', updateAboutTabs);
updateAboutTabs();

const portfolioItems = [...document.querySelectorAll('.portfolio-item')];
const filterButtons = document.querySelectorAll('.filter-btn');
filterButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    button.addEventListener('click', () => {
        filterButtons.forEach(filter => {
            const active = filter === button;
            filter.classList.toggle('active', active);
            filter.setAttribute('aria-pressed', String(active));
        });
        portfolioItems.forEach(item => {
            item.hidden = button.dataset.filter !== 'all' && !item.classList.contains(button.dataset.filter);
        });
    });
});

// One native dialog handles pointer, keyboard, and touch interactions.
const modal = document.createElement('dialog');
modal.className = 'portfolio-modal';
modal.innerHTML = `
    <div class="modal-content">
        <button class="close-modal" type="button" autofocus>×</button>
        <img class="modal-image" alt="">
        <p class="modal-error" role="status" hidden></p>
    </div>
`;
document.body.appendChild(modal);
const modalImage = modal.querySelector('img');
const modalError = modal.querySelector('.modal-error');
const closeModalButton = modal.querySelector('button');
let activeImage;

function updateImageLabels() {
    portfolioItems.forEach(item => {
        item.setAttribute('aria-label', translate('modal.open') + item.querySelector('img').alt);
    });
    closeModalButton.setAttribute('aria-label', translate('modal.close'));
    modalError.textContent = translate('modal.error');
    if (activeImage) {
        modalImage.alt = activeImage.alt;
        modal.setAttribute('aria-label', activeImage.alt);
    }
}
document.addEventListener('languagechange', updateImageLabels);

function openImage(item) {
    if (modal.open) return;
    activeImage = item.querySelector('img');
    modalError.hidden = true;
    modalImage.hidden = false;
    modalImage.src = activeImage.dataset.full;
    updateImageLabels();
    modal.showModal();
    document.body.classList.add('modal-open');
}

portfolioItems.forEach(item => {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-haspopup', 'dialog');
    item.addEventListener('click', () => openImage(item));
    item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openImage(item);
        }
    });
});
updateImageLabels();
closeModalButton.addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
    if (event.target === modal) {
        const bounds = modal.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
    }
});
modal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    modalImage.removeAttribute('src');
    activeImage = null;
});
modalImage.addEventListener('error', () => {
    if (!modal.open) return;
    modalImage.hidden = true;
    modalError.hidden = false;
});
