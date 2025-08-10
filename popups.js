(function(global){
  const rootId = 'modal-root';
  function openModal({title, content, actions}){
    const root = document.getElementById(rootId);
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `
      <style>
        .modal-wrap{position:fixed; inset:0; background:rgba(0,0,0,.35); display:grid; place-items:center; z-index:999}
        .modal{width:min(720px,92vw); background:#fff; border:1px solid #e5e7eb; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,.15); color:#111827}
        .modal .hd{display:flex; align-items:center; justify-content:space-between; padding:12px 14px; border-bottom:1px solid #e5e7eb}
        .modal .bd{padding:14px; max-height:65vh; overflow:auto}
        .modal .ft{padding:12px 14px; border-top:1px solid #e5e7eb; display:flex; gap:8px; justify-content:flex-end}
        .modal .close{height:36px; width:36px; border-radius:10px; border:1px solid #e5e7eb; background:#fff}
        .modal input, .modal textarea{width:100%; height:44px; border:1px solid #e5e7eb; border-radius:10px; padding:0 10px}
        .modal textarea{height:auto; min-height:96px; padding:10px}
        .btn{height:44px; padding:0 14px; border-radius:10px; border:1px solid #e5e7eb; background:#fff; font-weight:600}
        .btn.primary{background:#2563eb; color:#fff; border-color:transparent}
      </style>
      <div class="modal">
        <div class="hd">
          <div style="font-weight:700">${title||''}</div>
          <button class="close">✕</button>
        </div>
        <div class="bd"></div>
        <div class="ft"></div>
      </div>
    `;
    const bd = wrap.querySelector('.bd');
    const ft = wrap.querySelector('.ft');
    const close = ()=> wrap.remove();
    wrap.querySelector('.close').onclick = close;
    wrap.addEventListener('click', (e)=>{ if(e.target===wrap) close(); });
    if(typeof content === 'string') bd.innerHTML = content; else bd.appendChild(content);
    (actions||[]).forEach(a=>{
      const btn = document.createElement('button');
      btn.className = `btn ${a.variant||''}`;
      btn.textContent = a.label;
      btn.onclick = ()=> a.onClick?.(close);
      ft.appendChild(btn);
    });
    root.appendChild(wrap);
    return {close};
  }
  global.UI = global.UI || {};
  global.UI.openModal = openModal;
})(window);
