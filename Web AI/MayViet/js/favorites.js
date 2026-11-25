MV.boot('', async () => {
  if (!MV.requireLogin()) return; const [cats, prods] = await Promise.all([DB.all('categories'), DB.all('products')]); const favs = await MV.favIds();
  const rows = prods.filter(p => favs.has(Number(p.id)));
  document.getElementById('app').innerHTML = `<h1 class="section-title mb-4">Tour yêu thích</h1>` + (rows.length ? `<div class="row g-4">${rows.map(p => MV.tourCard(p, cats, favs, 'col-12 col-sm-6 col-lg-3').replace('data-fav=', 'data-remove="1" data-fav=')).join('')}</div>`
    : `<div class="card p-5 text-center"><i class="bi bi-heart fs-1 text-secondary"></i><h5 class="mt-2">Bạn chưa lưu tour nào</h5><div><a href="tours.html" class="btn btn-cam px-4 mt-2">Khám phá tour</a></div></div>`);
});
