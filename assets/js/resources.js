const storageKey = 'sioc-life:study-checklist:v1';
const boxes = [...document.querySelectorAll('.stages input')];
const note = document.querySelector('#storage-note');
const printButton = document.querySelector('#print');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

const stages = [...document.querySelectorAll('.stages details')];

// Links from the home search go straight to the relevant checklist.
function revealStage() {
    const target = document.getElementById(location.hash.slice(1));
    if (stages.includes(target)) target.open = true;
}
window.addEventListener('hashchange', revealStage);
revealStage();

// Printing always includes all four stages. Restore the reader's view afterwards.
let foldedBeforePrint;
window.addEventListener('beforeprint', () => {
    if (foldedBeforePrint) return;
    foldedBeforePrint = stages.filter(stage => !stage.open);
    foldedBeforePrint.forEach(stage => stage.open = true);
});
window.addEventListener('afterprint', () => {
    foldedBeforePrint?.forEach(stage => stage.open = false);
    foldedBeforePrint = null;
});

function showProgress() {
    stages.forEach(stage => {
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
    note.textContent = '点开阶段勾选，进度仅存本机浏览器。';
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
