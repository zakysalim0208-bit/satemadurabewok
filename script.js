// Helper: format to Rupiah (no decimals)
function toRupiah(n){
  return n.toLocaleString('id-ID', { style:'currency', currency:'IDR', minimumFractionDigits:0, maximumFractionDigits:0 });
}

// Theme toggle (respect system preference, allow manual toggle)
const themeToggle = document.getElementById('themeToggle');
themeToggle?.addEventListener('click', () => {
  const light = document.documentElement.dataset.theme === 'light';
  document.documentElement.dataset.theme = light ? 'dark' : 'light';
  if(light){
    localStorage.setItem('theme', 'dark');
  } else {
    localStorage.setItem('theme', 'light');
  }
});
(function initTheme(){
  const saved = localStorage.getItem('theme');
  if(saved){ document.documentElement.dataset.theme = saved; }
})();

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Quantity plus/minus
document.querySelectorAll('.menu-card').forEach(card => {
  const minus = card.querySelector('.minus');
  const plus = card.querySelector('.plus');
  const input = card.querySelector('.qty-input');
  const addBtn = card.querySelector('.add');

  minus.addEventListener('click', () => {
    const v = Math.max(0, (parseInt(input.value || '0', 10) - 1));
    input.value = v;
  });
  plus.addEventListener('click', () => {
    const v = Math.max(0, (parseInt(input.value || '0', 10) + 1));
    input.value = v;
  });
  addBtn.addEventListener('click', () => {
    const qty = parseInt(input.value || '0', 10);
    if(qty > 0){
      addToOrder(card.dataset.name, parseInt(card.dataset.price, 10), qty);
      input.value = 0;
    }
  });
});

// Order state
const order = new Map(); // key: name, value: {price, qty}
const orderListEl = document.getElementById('orderList');
const grandTotalEl = document.getElementById('grandTotal');
const waOrderBtn = document.getElementById('waOrder');
const clearBtn = document.getElementById('clearOrder');

function addToOrder(name, price, qty){
  const current = order.get(name) || { price, qty: 0 };
  current.qty += qty;
  order.set(name, current);
  renderOrder();
}

function removeFromOrder(name){
  order.delete(name);
  renderOrder();
}

function changeQty(name, delta){
  const item = order.get(name);
  if(!item) return;
  item.qty = Math.max(0, item.qty + delta);
  if(item.qty === 0) order.delete(name);
  renderOrder();
}

function renderOrder(){
  orderListEl.innerHTML = '';
  let total = 0;
  for(const [name, {price, qty}] of order.entries()){
    const itemEl = document.createElement('div');
    itemEl.className = 'order-item';
    const sub = price * qty;
    total += sub;

    const left = document.createElement('div');
    left.innerHTML = `<strong>${name}</strong><br><small class="muted">${qty} × ${toRupiah(price)}</small>`;

    const mid = document.createElement('div');
    mid.innerHTML = `<strong>${toRupiah(sub)}</strong>`;

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '6px';
    right.innerHTML = `
      <button class="btn icon" aria-label="Kurangi">−</button>
      <button class="btn icon" aria-label="Tambah">+</button>
      <button class="btn ghost" aria-label="Hapus">Hapus</button>
    `;

    const [btnMinus, btnPlus, btnDelete] = right.querySelectorAll('button');
    btnMinus.addEventListener('click', () => changeQty(name, -1));
    btnPlus.addEventListener('click', () => changeQty(name, +1));
    btnDelete.addEventListener('click', () => removeFromOrder(name));

    itemEl.appendChild(left);
    itemEl.appendChild(mid);
    itemEl.appendChild(right);
    orderListEl.appendChild(itemEl);
  }

  grandTotalEl.textContent = toRupiah(total);

  // Build WhatsApp text
  if(order.size > 0){
    const lines = [];
    lines.push('*Pesanan Warung Sate Madura*');
    for(const [name, {price, qty}] of order.entries()){
      lines.push(`- ${name} ${qty}x @ ${toRupiah(price)} = ${toRupiah(price*qty)}`);
    }
    lines.push(`*Total: ${toRupiah(total)}*`);
    lines.push('');
    lines.push('Nama: ');
    lines.push('Catatan: ');

    const msg = encodeURIComponent(lines.join('\n'));
    waOrderBtn.href = `https://wa.me/?text=${msg}`;
    waOrderBtn.setAttribute('aria-disabled', 'false');
  }else{
    waOrderBtn.href = '#';
    waOrderBtn.setAttribute('aria-disabled', 'true');
  }
}

clearBtn.addEventListener('click', () => {
  order.clear();
  renderOrder();
});

// Direct WA (header contact)
document.getElementById('waDirect')?.addEventListener('click', (e) => {
  // no-op; link already set
});