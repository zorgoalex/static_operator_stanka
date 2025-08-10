(function(global){
  function filterOrders(orders, q, status){
    let res = orders;
    if(q){
      const s = q.trim().toLowerCase();
      res = res.filter(o=> (o.order_name+o.client_name).toLowerCase().includes(s));
    }
    if(status && status!=='all'){
      res = res.filter(o=> o.status===status);
    }
    return res;
  }

  function computeProgress(order){
    const totalPlan = order.details.reduce((a,i)=>a+i.qty_plan,0);
    const totalDone = order.details.reduce((a,i)=>a+i.qty_done,0);
    const pct = totalPlan? Math.round((totalDone/totalPlan)*100):0;
    return {totalPlan, totalDone, pct};
  }

  global.Filters = {filterOrders, computeProgress};
})(window);
