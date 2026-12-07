document.querySelectorAll('.site-nav').forEach((nav) => {
    const toggle = nav.querySelector('.site-nav-toggle');
    const menu = nav.querySelector('.site-nav-menu');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
        nav.classList.toggle('site-nav-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    setOpen(false);
    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (event) => {
        if (!nav.contains(event.target)) setOpen(false);
    });
    nav.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });
    const desktop = window.matchMedia('(min-width: 1024px)');
    desktop.addEventListener('change', () => setOpen(false));
});
