function foodGallery(name, images) {
    const media = document.createElement('div');
    media.className = 'food-card__media';
    const main = new Image();
    main.className = 'main-img';
    main.loading = 'lazy';
    media.append(main);

    let index = 0;
    function show(i) {
        index = (i + images.length) % images.length;
        const original = images[index];
        main.alt = `${name}，第 ${index + 1} 张`;
        main.onerror = () => {
            if (main.getAttribute('src') !== original) {
                main.src = original;
            } else if (images.length === 1) {
                media.remove();
            } else {
                images.splice(index, 1);
                if (images.length === 1) media.querySelectorAll('button').forEach(btn => btn.remove());
                show(index);
            }
        };
        main.src = original.replace('/images/food/', '/images/thumbs/food/').replace(/\.jpe?g$/i, '.webp');
    }

    if (images.length > 1) {
        media.insertAdjacentHTML('beforeend', `
            <button class="media-nav nav-prev" type="button" aria-label="上一张">‹</button>
            <button class="media-nav nav-next" type="button" aria-label="下一张">›</button>`);
        media.querySelector('.nav-prev').onclick = () => show(index - 1);
        media.querySelector('.nav-next').onclick = () => show(index + 1);
        media.onkeydown = event => {
            if (event.key === 'ArrowLeft') show(index - 1);
            if (event.key === 'ArrowRight') show(index + 1);
        };
    }
    show(0);
    return media;
}

function foodCard(item) {
    const card = document.createElement('article');
    card.className = 'food-card';
    card.innerHTML = `
        <div class="food-card__content">
            <h3 class="food-card__title"></h3>
            <div class="food-card__tags"></div>
            <p class="food-card__review"></p>
            <div class="food-card__meta"></div>
        </div>`;
    const content = card.querySelector('.food-card__content');
    content.querySelector('h3').textContent = item.name;
    content.querySelector('p').textContent = item.shortReview;
    for (const tag of item.tags || []) {
        const label = document.createElement('span');
        label.className = 'tag';
        label.textContent = tag;
        content.querySelector('.food-card__tags').append(label);
    }
    content.querySelector('.food-card__meta').textContent = [item.price, item.distance].filter(Boolean).join(' · ');
    if (/^https?:\/\//i.test(item.mapUrl)) {
        const map = document.createElement('a');
        map.href = item.mapUrl;
        map.textContent = '查看地图 ↗';
        map.target = '_blank';
        map.rel = 'noopener noreferrer';
        content.append(map);
    }
    const images = item.images?.length ? item.images : item.image ? [item.image] : [];
    if (images.length) card.prepend(foodGallery(item.name, images));
    return card;
}

fetch('../assets/data/food.json')
    .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
    })
    .then(items => {
        for (const [id, category] of [['internal-food', '所内'], ['external-food', '所外']]) {
            const cards = items.filter(item => item.category === category).map(foodCard);
            document.querySelector('#' + id + ' .food-grid').replaceChildren(...cards);
        }
    })
    .catch(error => {
        console.error('加载餐饮信息失败', error);
        document.querySelectorAll('.food-grid').forEach(grid => {
            grid.textContent = '餐饮信息暂时无法加载，请稍后刷新。';
        });
    });
