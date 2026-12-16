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

// Keep the original text selectable if clipboard access is unavailable.
for (const button of document.querySelectorAll('button[data-copy]')) {
    button.hidden = false;
    button.setAttribute('aria-live', 'polite');
    const label = button.textContent;
    let timer;
    button.addEventListener('click', async () => {
        const id = button.dataset.copy;
        const value = id === 'url' ? location.href : document.getElementById(id).textContent.trim();
        try {
            await navigator.clipboard.writeText(value);
            button.textContent = '已复制';
            clearTimeout(timer);
            timer = setTimeout(() => { button.textContent = label; }, 2000);
        } catch {
            window.prompt('请手动复制以下内容', value);
        }
    });
}

const comments = document.getElementById('giscus-container');
if (comments) {
    // Keep the existing GitHub Discussions mapping on every page.
    const status = comments.querySelector('[role=status]');
    function loadComments() {
        const script = document.createElement('script');
        script.src = 'https://giscus.app/client.js';
        script.async = true;
        script.crossOrigin = 'anonymous';
        Object.assign(script.dataset, {
            repo: 'jiaodu1307/sioc-life', repoId: 'R_kgDOOV7PfQ',
            category: 'General', categoryId: 'DIC_kwDOOV7Pfc4CxHjU',
            mapping: 'pathname', strict: '0', reactionsEnabled: '1', emitMetadata: '0',
            inputPosition: 'bottom', theme: 'preferred_color_scheme', lang: 'zh-CN'
        });
        status.textContent = '正在加载评论…';
        script.onload = () => status.remove();
        script.onerror = () => { status.textContent = '评论暂时无法加载，可以前往 GitHub 参与讨论。'; };
        comments.append(script);
    }
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                loadComments();
            }
        }, {rootMargin: '120px'});
        observer.observe(comments);
    } else loadComments();
}
