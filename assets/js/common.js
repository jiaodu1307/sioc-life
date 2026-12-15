const topButton = document.getElementById('backToTopBtn');
if (topButton) {
    const updateTopButton = () => topButton.classList.toggle('is-visible', window.scrollY > 320);
    updateTopButton();
    window.addEventListener('scroll', updateTopButton, { passive: true });
    topButton.addEventListener('click', () => {
        const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    });
}
