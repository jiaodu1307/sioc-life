const grid = document.querySelector('.cat-grid');
const modal = document.getElementById('imageModal');
const fullImage = document.getElementById('modalImage');
const message = document.getElementById('photo-status');

modal.querySelector('.close-modal').onclick = () => modal.close();
modal.onclick = event => {
    if (event.target === modal) modal.close();
};
modal.onclose = () => {
    if (!modal.open) fullImage.removeAttribute('src');
};
fullImage.onload = () => {
    message.textContent = '';
    fullImage.hidden = false;
};
fullImage.onerror = () => {
    message.textContent = '原图加载失败，请稍后重试。';
};

function catCard(cat) {
    const card = document.createElement('article');
    card.className = 'cat-card';
    card.innerHTML = `
        <a class="cat-image"></a>
        <div class="cat-info">
            <h3 class="cat-name"></h3>
            <p class="cat-description"></p>
        </div>`;
    card.querySelector('h3').textContent = cat.name;
    const description = card.querySelector('p');
    for (const [key, value] of Object.entries(cat.details)) {
        if (!value) continue;
        const label = document.createElement('strong');
        label.textContent = key + '　';
        description.append(label, value, document.createElement('br'));
    }

    const link = card.querySelector('a');
    link.href = cat.image;
    link.setAttribute('aria-label', '查看' + cat.name + '的原图');
    const thumbnail = new Image();
    thumbnail.alt = cat.name;
    thumbnail.className = 'cat-thumbnail';
    thumbnail.loading = 'lazy';
    thumbnail.onerror = () => {
        if (thumbnail.src !== link.href) thumbnail.src = link.href;
        else link.remove();
    };
    thumbnail.src = cat.image.replace('/images/cats/', '/images/thumbs/cats/').replace(/\.jpe?g$/i, '.webp');
    link.append(thumbnail);
    link.onclick = event => {
        if (!modal.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        message.textContent = '正在加载原图…';
        fullImage.hidden = true;
        fullImage.alt = cat.name;
        fullImage.src = link.href;
        modal.showModal();
    };
    return card;
}

fetch('../assets/data/cats.json')
    .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
    })
    .then(cats => grid.replaceChildren(...cats.map(catCard)))
    .catch(error => {
        console.error('加载猫猫数据失败', error);
        grid.textContent = '猫猫图鉴暂时无法加载，请稍后刷新。';
    });
