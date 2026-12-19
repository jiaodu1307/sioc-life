const storageKey = 'sioc-life:study-checklist:v1';
const boxes = [...document.querySelectorAll('.stages input')];
const note = document.querySelector('#storage-note');
const printButton = document.querySelector('#print');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

function showProgress() {
    document.querySelectorAll('.stages section').forEach(stage => {
        const total = stage.querySelectorAll('input').length;
        const done = stage.querySelectorAll(':checked').length;
        stage.querySelector('output').textContent = `已完成 ${done} / ${total}`;
    });
}

function storageUnavailable() {
    note.textContent = '浏览器无法保存进度。关闭页面前可以打印或另存为 PDF。';
}

try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) boxes.forEach(box => { box.checked = saved.includes(box.id); });
    note.textContent = '进度仅存本机浏览器。公用电脑用后请取消勾选。';
} catch {
    storageUnavailable();
}
showProgress();

document.querySelector('.stages').addEventListener('change', () => {
    showProgress();
    try {
        const checked = boxes.filter(box => box.checked).map(box => box.id);
        if (checked.length) localStorage.setItem(storageKey, JSON.stringify(checked));
        else localStorage.removeItem(storageKey);
    } catch {
        storageUnavailable();
    }
});
