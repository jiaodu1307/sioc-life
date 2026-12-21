// An inline panel leaves the model visible while zooming or rotating.
export function bindTools(button) {
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    const dialog=button.closest('dialog');
    function close() {
        if (panel.hidden) return;
        if (panel.contains(document.activeElement)) button.focus({preventScroll:true});
        panel.hidden=true;
        button.setAttribute('aria-expanded','false');
    }
    button.onclick=()=>{
        if (!panel.hidden) return close();
        panel.hidden=false;
        button.setAttribute('aria-expanded','true');
    };
    panel.addEventListener('click',event=>{
        if (event.target.closest('[data-done]')) close();
    });
    function escape(event) {
        if (panel.hidden || (event.type==='keydown' && event.key!=='Escape')) return;
        event.preventDefault();
        event.stopPropagation();
        close();
    }
    (dialog || button.closest('.scene')).addEventListener('keydown',escape,true);
    dialog?.addEventListener('cancel',escape,true);
    dialog?.addEventListener('close',close);
    return close;
}
