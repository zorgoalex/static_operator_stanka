(function(global){
  function specText(s){ return [
    s.frez?'фрез✓':'фрез—',
    s.pris?'прис✓':'прис—',
    s.okl?'окл✓':'окл—',
    s.krom?'кром✓':'кром—'
  ].join(' / '); }

  function statusPill(st){
    const map = {none:'Ожидает', done:'Готово', partial:'Частично', skipped:'Пропуск'};
    const cls = {none:'none', done:'done', partial:'partial', skipped:'skipped'}[st]||'none';
    return `<span class="status-pill"><span class="dot ${cls}"></span>${map[st]||st}</span>`;
  }

  function renderOrdersTable(tbody, orders){
    tbody.innerHTML = '';
    const frag = document.createDocumentFragment();
    orders.forEach(o=>{
      const doneCount = o.details.filter(d=> d.status==='done' && (d.qty_done>=d.qty_plan)).length;
      const tr = document.createElement('tr');
      if(doneCount === o.details.length && o.details.length>0) tr.classList.add('row-done');
      const url = `order.html?order_id=${encodeURIComponent(o.order_id)}`;
      tr.innerHTML = `
        <td><a href="${url}">${o.order_name}</a></td>
        <td>${o.order_date}</td>
        <td>${o.client_name}</td>
        <td>${o.manager}</td>
        <td>${o.priority}</td>
        <td>${o.status}</td>
        <td>${doneCount}</td>
        <td>${o.details.length}</td>
      `;
      frag.appendChild(tr);
    });
    tbody.appendChild(frag);
  }

  function renderOrderHeader(el, order){
    el.innerHTML = `
      <div class="pill"><b>№ заказа:</b> ${order.order_name}</div>
      <div class="pill"><b>Клиент:</b> ${order.client_name}</div>
      <div class="pill"><b>Дата:</b> ${order.order_date}</div>
      <div class="pill"><b>Менеджер:</b> ${order.manager}</div>
    `;
  }

  function renderDetailsTable(tbody, order, onChange){
    tbody.innerHTML = '';
    const frag = document.createDocumentFragment();
    order.details.forEach(item=>{
      const tr = document.createElement('tr');
      tr.dataset.id = item.detail_id;
      tr.innerHTML = `
        <td>${item.num}</td>
        <td>${item.width}×${item.height} мм</td>
        <td><span class="badge">${item.qty_done}/${item.qty_plan}</span></td>
        <td>${specText(item.specs)}</td>
        <td class="status-cell">${statusPill(item.status)}</td>
        <td class="col-actions">
          <div class="actions">
            <button class="btn success" data-act="done">Сделано</button>
            <button class="btn warn" data-act="partial">Частично</button>
            <button class="btn danger" data-act="skip">Пропуск</button>
            <button class="btn" data-act="note">Примечание</button>
          </div>
        </td>
      `;

      function applyStatusClass(){
        const sc = tr.querySelector('.status-cell');
        sc.classList.remove('status-done','status-partial','status-skipped');
        if(item.status==='done') sc.classList.add('status-done');
        if(item.status==='partial') sc.classList.add('status-partial');
        if(item.status==='skipped') sc.classList.add('status-skipped');
      }

      function updateRow(){
        tr.querySelector('.badge').textContent = `${item.qty_done}/${item.qty_plan}`;
        tr.querySelector('.status-cell').innerHTML = statusPill(item.status);
        applyStatusClass();
        onChange?.(item);
      }
      applyStatusClass();

      tr.querySelector('[data-act="done"]').onclick = ()=>{
        item.qty_done = item.qty_plan;
        item.status = 'done';
        updateRow();
      };
      tr.querySelector('[data-act="partial"]').onclick = ()=>{
        const wrap = document.createElement('div');
        wrap.innerHTML = `
          <label>Введите выполненное количество (1..${item.qty_plan-1})</label>
          <input type="number" min="1" max="${item.qty_plan-1}" step="1" value="${Math.max(1,Math.min(item.qty_plan-1,item.qty_done||1))}" />
        `;
        UI.openModal({
          title:`Частично · деталь #${item.num}`,
          content: wrap,
          actions:[
            {label:'Отмена', onClick:(c)=>c()},
            {label:'OK', variant:'primary', onClick:(c)=>{
              const val = Number(wrap.querySelector('input').value||0);
              if(val>0 && val<item.qty_plan){
                item.qty_done = val;
                item.status = 'partial';
                updateRow();
                c();
              } else {
                wrap.querySelector('input').focus();
              }
            }}
          ]
        });
      };
      tr.querySelector('[data-act="skip"]').onclick = ()=>{
        const ta = document.createElement('textarea');
        ta.placeholder = 'Причина пропуска...';
        ta.value = item.note||'';
        UI.openModal({
          title:`Пропуск · деталь #${item.num}`,
          content: ta,
          actions:[
            {label:'Отмена', onClick:(c)=>c()},
            {label:'OK', variant:'primary', onClick:(c)=>{
              item.status = 'skipped';
              item.note = ta.value.trim();
              updateRow();
              c();
            }}
          ]
        });
      };
      tr.querySelector('[data-act="note"]').onclick = ()=>{
        const ta = document.createElement('textarea');
        ta.placeholder = 'Примечание к детали...';
        ta.value = item.note||'';
        UI.openModal({
          title:`Примечание · деталь #${item.num}`,
          content: ta,
          actions:[
            {label:'Отмена', onClick:(c)=>c()},
            {label:'Сохранить', variant:'primary', onClick:(c)=>{
              item.note = ta.value.trim();
              updateRow();
              c();
            }}
          ]
        });
      };

      frag.appendChild(tr);
    });
    tbody.appendChild(frag);
  }

  global.UI = global.UI || {};
  global.UI.renderOrdersTable = renderOrdersTable;
  global.UI.renderOrderHeader = renderOrderHeader;
  global.UI.renderDetailsTable = renderDetailsTable;
})(window);
