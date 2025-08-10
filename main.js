(function(){
  const page = document.body.dataset.page || 'orders';

  const shiftToggle = document.getElementById('shiftToggle');
  const todayEl = document.getElementById('today');
  const operatorNameEl = document.getElementById('operatorName');

  if(todayEl) todayEl.textContent = new Date().toLocaleDateString('ru-RU');
  if(operatorNameEl) operatorNameEl.textContent = 'Оператор: Имангалиев Е.';

  const shiftKey = 'operator_shift';
  const savedShift = localStorage.getItem(shiftKey)||'day';
  if(shiftToggle){ shiftToggle.checked = (savedShift==='night'); }
  document.body.classList.toggle('night', savedShift==='night');
  if(shiftToggle){
    shiftToggle.onchange = ()=>{
      const v = shiftToggle.checked ? 'night' : 'day';
      localStorage.setItem(shiftKey, v);
      document.body.classList.toggle('night', v==='night');
    };
  }

  const LS_KEY = 'operator_table_progress_split_v1';

  if(page==='orders'){
    const burger = document.getElementById('burger');
    const sidemenu = document.getElementById('sidemenu');
    if(burger && sidemenu){
      sidemenu.querySelector('.close').onclick = ()=> sidemenu.classList.add('hidden');
      burger.onclick = ()=> sidemenu.classList.toggle('hidden');
    }
    const ordersTableBody = document.querySelector('#ordersTable tbody');
    const orderSearch = document.getElementById('orderSearch');
    const orderStatus = document.getElementById('orderStatus');

    let orders = structuredClone(DEMO.orders);

    // restore progress from LS into orders copy
    (function restoreAll(){
      const all = JSON.parse(localStorage.getItem(LS_KEY)||'{}');
      orders.forEach(o=>{
        const saved = all[String(o.order_id)]||[];
        const map = Object.fromEntries(saved.map(x=>[x.id, x]));
        o.details.forEach(d=>{
          if(map[d.detail_id]){
            d.qty_done = map[d.detail_id].qty_done;
            d.status = map[d.detail_id].status;
            d.note = map[d.detail_id].note;
          }
        });
      });
    })();

    function refresh(){
      const filtered = Filters.filterOrders(orders, orderSearch.value, orderStatus.value);
      UI.renderOrdersTable(ordersTableBody, filtered);
    }
    orderSearch.oninput = refresh;
    orderStatus.onchange = refresh;
    refresh();
  }

  if(page==='order'){
    const detailsTableBody = document.querySelector('#detailsTable tbody');
    const orderHeader = document.getElementById('orderHeader');
    const btnSave = document.getElementById('btnSave');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const saving = document.getElementById('saving');

    const params = new URLSearchParams(location.search);
    const oid = Number(params.get('order_id'));
    const orders = structuredClone(DEMO.orders).sort((a,b)=> a.order_id - b.order_id);
    let idx = Math.max(0, orders.findIndex(o=>o.order_id===oid));
    let order = orders[idx] || orders[0];

    // restore from LS for this order
    (function restore(){
      const all = JSON.parse(localStorage.getItem(LS_KEY)||'{}');
      const saved = all[String(order.order_id)]||[];
      const map = Object.fromEntries(saved.map(x=>[x.id, x]));
      order.details.forEach(d=>{
        if(map[d.detail_id]){
          d.qty_done = map[d.detail_id].qty_done;
          d.status = map[d.detail_id].status;
          d.note = map[d.detail_id].note;
        }
      });
    })();

    function showSaving(on){
      if(!saving) return;
      saving.classList.toggle('hidden', !on);
    }

    function persist(){
      const all = JSON.parse(localStorage.getItem(LS_KEY)||'{}');
      all[String(order.order_id)] = order.details.map(d=>({id:d.detail_id, qty_done:d.qty_done, status:d.status, note:d.note||''}));
      localStorage.setItem(LS_KEY, JSON.stringify(all));
    }

    function onDetailChange(){
      showSaving(true);
      // имитация асинхронного сохранения
      setTimeout(()=>{
        persist();
        showSaving(false);
      }, 450);
    }

    function renderNavButtons(){
      const prev = orders[idx-1];
      const next = orders[idx+1];
      if(prev){
        btnPrev.disabled = false;
        btnPrev.textContent = `Предыдущий заказ: ${prev.order_name}`;
        btnPrev.onclick = ()=> location.href = `order.html?order_id=${prev.order_id}`;
      } else {
        btnPrev.disabled = true;
        btnPrev.textContent = `Предыдущий заказ: —`;
      }
      if(next){
        btnNext.disabled = false;
        btnNext.textContent = `Следующий заказ: ${next.order_name}`;
        btnNext.onclick = ()=> location.href = `order.html?order_id=${next.order_id}`;
      } else {
        btnNext.disabled = true;
        btnNext.textContent = `Следующий заказ: —`;
      }
    }

    UI.renderOrderHeader(orderHeader, order);
    UI.renderDetailsTable(detailsTableBody, order, onDetailChange);
    renderNavButtons();

    btnSave.onclick = ()=>{
      showSaving(true);
      setTimeout(()=>{ persist(); showSaving(false); UI.openModal({title:'Сохранено', content:'Прогресс сохранён (localStorage).', actions:[{label:'OK', variant:'primary', onClick:(c)=>c()}]}); }, 350);
    };
    btnSubmit.onclick = ()=>{
      const payload = {
        order_id: order.order_id,
        order_name: order.order_name,
        submitted_at: new Date().toISOString(),
        items: order.details.map(d=>({id:d.detail_id, qty_done:d.qty_done, status:d.status, note:d.note}))
      };
      const pre = document.createElement('pre');
      pre.textContent = JSON.stringify(payload, null, 2);
      UI.openModal({title:'Отправить статус', content:pre, actions:[
        {label:'Закрыть', onClick:(c)=>c()},
        {label:'Отправить', variant:'primary', onClick:(c)=>{ c(); UI.openModal({title:'Готово', content:'Статусы отправлены (демо).', actions:[{label:'OK', variant:'primary', onClick:(x)=>x()}]}); }}
      ]});
    };
  }
})();
