// ======================== demo-data.js ========================
// Демоданные, приближенные к схеме v10: заказы, позиции, материалы, статусы и т.п.
// Данные достаточно большие для демонстрации фильтров и производительности на планшете.

// Демо-набор заказов и деталей (общий для обеих страниц, v2)
const DEMO = (()=>{
  const rnd = (a,b)=> Math.floor(Math.random()*(b-a+1))+a;
  const managers = ['Сейдахмет А.', 'Жумагалиев Т.', 'Есенов Н.', 'Нурпеисов Д.'];
  const clients = ['Тлеуханова С.', 'Абдрахманов А.', 'Сарыбаев Ж.', 'Турсын Г.', 'Смагулов М.', 'Алпамыс А.'];
  const specs = ()=>({frez: !!rnd(0,1), pris: !!rnd(0,1), okl: !!rnd(0,1), krom: !!rnd(0,1)});

  const orders = Array.from({length:28}).map((_,i)=>{
    const id = 3400+i;
    const detailsCount = rnd(9,30);
    const items = Array.from({length:detailsCount}).map((__,j)=>{
      const w = rnd(200,1200), h = rnd(200,2400);
      const qty = rnd(1,22);
      const s = specs();
      return {
        detail_id: `${id}-${100+j}`,
        num: j+1,
        width: w, height: h, qty_plan: qty, qty_done: 0,
        status: 'none', // none | done | partial | skipped
        note: '',
        specs: s
      };
    });
    return {
      order_id: id,
      order_name: `ORD-${id}`,
      order_date: new Date(Date.now() - rnd(1,10)*86400000).toISOString().slice(0,10),
      client_name: clients[rnd(0,clients.length-1)],
      manager: managers[rnd(0,managers.length-1)],
      priority: ['Высокий','Средний','Низкий'][rnd(0,2)],
      status: ['Принят','В производстве','Готов к выдаче','Выполнен'][rnd(0,3)],
      details: items
    };
  });

  return {orders};
})();
