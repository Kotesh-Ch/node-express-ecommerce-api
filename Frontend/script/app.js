const API = 'https://node-express-ecommerce-api.onrender.com/api';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const token = () => localStorage.getItem('token');
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const getCart = () => read('cart') || [];
const count = () => getCart().reduce((s, i) => s + i.quantity, 0);
const q = new URLSearchParams(location.search);
const wait = '<p class="msg">Loading… the server can take a minute to wake up.</p>';
const note = t => `<p class="msg">${esc(t)}</p>`;
let products = [];

function setCart(c) {
  localStorage.setItem('cart', JSON.stringify(c));
  if ($('#cart-count')) $('#cart-count').textContent = count();
}
function toast(text) {
  const t = $('.toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast' }));
  t.setAttribute('role', 'status');
  t.textContent = text; t.classList.add('show');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 3000);
}
async function api(path, body) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token()) headers.authorization = `Bearer ${token()}`;
  const res = await fetch(API + path, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `Request failed (${res.status})`), { status: res.status });
  return data;
}

const pic = p => {
  const src = p.image || p.imageUrl || p.images?.[0]?.url || p.images?.[0];
  return `<div class="pic">${typeof src === 'string' ? `<img src="${esc(src)}" alt="${esc(p.name)}">` : esc(p.name?.[0])}</div>`;
};
const cat = p => p.category || 'General';
const link = p => `product.html?id=${encodeURIComponent(p._id)}`;
const stock = p => p.stock > 5 ? '<p class="ok">In stock</p>' : `<p class="low">${p.stock > 0 ? `Only ${p.stock} left` : 'Out of stock'}</p>`;
const addBtn = p => `<button class="btn" data-add="${esc(p._id)}" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? 'Add to cart' : 'Sold out'}</button>`;
const card = p => `<article class="card"><a href="${link(p)}">${pic(p)}<h3>${esc(p.name)}</h3></a><p class="price">${money(p.price)}</p>${stock(p)}${addBtn(p)}</article>`;

function add(id, n = 1) {
  const p = products.find(x => x._id === id);
  if (!p) return;
  const cart = getCart(), item = cart.find(i => i.product === id), total = (item?.quantity || 0) + n;
  if (total > p.stock) return toast('No more stock available');
  if (item) Object.assign(item, { quantity: total, stock: p.stock });
  else cart.push({ product: id, name: p.name, price: p.price, quantity: n, stock: p.stock, image: p.image || p.imageUrl });
  setCart(cart); toast(`${p.name} added to cart`);
  return true;
}

function shell() {
  const name = token() ? read('user')?.username || 'Your account' : 'Sign in';
  document.body.insertAdjacentHTML('afterbegin', `<header class="top"><a class="logo" href="home.html">My<span>Store</span></a>
    <form class="search" action="products.html" role="search"><input name="q" value="${esc(q.get('q'))}" placeholder="Search products or categories" aria-label="Search"><button>Search</button></form>
    <a class="nav" href="${token() ? 'profile.html' : 'index.html'}"><small>Hello</small>${esc(name)}</a>
    <a class="nav" href="orders.html"><small>Your</small>Orders</a>
    <a class="nav cart" href="cart.html">Cart <b id="cart-count">${count()}</b></a></header>
    <nav class="sub" id="cats"><a href="products.html">All products</a></nav>`);
  document.body.insertAdjacentHTML('beforeend', '<footer><button id="top">Back to top</button><p>My Store</p></footer>');
}

async function loadProducts() {
  const d = await api('/products');
  products = Array.isArray(d) ? d : d.products || [];
  const cats = [...new Set(products.map(cat))];
  $('#cats').insertAdjacentHTML('beforeend', cats.map(c => `<a href="products.html?cat=${encodeURIComponent(c)}">${esc(c)}</a>`).join(''));
  return cats;
}

const pages = {
  login(main) {
    main.innerHTML = `<form class="box login"><a class="logo" href="home.html">MyStore</a><h2>Sign in</h2>
      <label>Username or email<input name="username" autocomplete="username" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn" value="in">Sign in</button><button class="btn alt" value="up">Create account</button></form>`;
    $('form').onsubmit = async e => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target));
      try {
        if (e.submitter?.value === 'up') { await api('/signup', body); return toast('Account created. Now sign in.'); }
        localStorage.removeItem('token'); localStorage.removeItem('user');
        const data = await api('/signin', body);
        if (!data.token) throw new Error(data.message || 'Sign in failed');
        localStorage.setItem('token', data.token);
        await api('/profile').then(d => localStorage.setItem('user', JSON.stringify(d.user))).catch(() => {});
        location.href = 'home.html';
      } catch (err) { toast(err.message); }
    };
  },

  async home(main, ready) {
    main.innerHTML = `<section class="hero"><h1>Shop everything in one place</h1><a class="btn" href="products.html">Shop all products</a></section><div class="wrap overlap" id="body">${wait}</div>`;
    const cats = await ready;
    $('#body').innerHTML = `<div class="grid">${cats.slice(0, 4).map(c => `<div class="card"><h2>${esc(c)}</h2><div class="mini">${products.filter(p => cat(p) === c).slice(0, 4).map(p => `<a href="${link(p)}">${pic(p)}<p>${esc(p.name)}</p></a>`).join('')}</div><a class="link" href="products.html?cat=${encodeURIComponent(c)}">See more</a></div>`).join('')}</div>
      <h2>Available now</h2><div class="grid">${products.filter(p => p.stock > 0).slice(0, 10).map(card).join('')}</div>`;
  },

  async products(main, ready) {
    main.innerHTML = `<div class="wrap listing"><aside class="box">
      <label>Category<select id="cat"><option value="">All</option></select></label>
      <label>Price<select id="max"><option value="">Any price</option>${[500, 1000, 5000, 20000, 50000].map(n => `<option value="${n}">Up to ${money(n)}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" id="only"> In stock only</label>
      <label>Sort by<select id="sort"><option value="">Featured</option><option value="1">Price: low to high</option><option value="-1">Price: high to low</option></select></label>
      </aside><section><h2 id="total"></h2><div class="grid" id="grid">${wait}</div></section></div>`;
    const cats = await ready;
    $('#cat').innerHTML += cats.map(c => `<option>${esc(c)}</option>`).join('');
    $('#cat').value = q.get('cat') || '';
    const draw = () => {
      const word = (q.get('q') || '').toLowerCase(), c = $('#cat').value, max = +$('#max').value, dir = +$('#sort').value;
      const list = products.filter(p => `${p.name} ${cat(p)}`.toLowerCase().includes(word) && (!c || cat(p) === c) && (!max || p.price <= max) && (!$('#only').checked || p.stock > 0));
      if (dir) list.sort((a, b) => (a.price - b.price) * dir);
      $('#total').textContent = `${list.length} results`;
      $('#grid').innerHTML = list.map(card).join('') || note('No products match. Try changing the filters.');
    };
    $('aside').onchange = draw; draw();
  },

  async product(main, ready) {
    main.innerHTML = wait;
    await ready;
    const p = products.find(x => x._id === q.get('id'));
    if (!p) return main.innerHTML = note('Product not found.');
    main.innerHTML = `<div class="wrap"><div class="detail box">${pic(p)}
      <div><h1>${esc(p.name)}</h1><p>${esc(cat(p))}</p><hr><p class="price">${money(p.price)}</p><p>${esc(p.description)}</p></div>
      <div class="box">${stock(p)}<label>Quantity<select id="n">${Array.from({ length: Math.max(0, Math.min(p.stock, 10)) }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
      <p><button class="btn" id="add" ${p.stock > 0 ? '' : 'disabled'}>Add to cart</button></p><button class="btn alt" id="buy" ${p.stock > 0 ? '' : 'disabled'}>Buy now</button></div></div>
      <h2>Related products</h2><div class="grid">${products.filter(x => x !== p && cat(x) === cat(p)).slice(0, 5).map(card).join('')}</div></div>`;
    $('#add').onclick = () => add(p._id, +$('#n').value);
    $('#buy').onclick = () => add(p._id, +$('#n').value) && (location.href = 'cart.html');
  },

  cart(main) {
    const draw = () => {
      const cart = getCart(), total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      main.innerHTML = `<div class="wrap split"><section class="box"><h1>Shopping cart</h1>${cart.map((i, n) => `<div class="row">${pic(i)}<div><h3>${esc(i.name)}</h3><p class="price">${money(i.price)}</p>
        <div class="qty"><button data-n="${n}" data-d="-1" aria-label="Decrease">−</button><span>${i.quantity}</span><button data-n="${n}" data-d="1" aria-label="Increase">+</button> <button class="link" data-n="${n}" data-d="0">Remove</button></div></div></div>`).join('') || '<p class="msg">Your cart is empty. <a class="link" href="products.html">Browse products</a></p>'}</section>
        <div class="box"><h3>Subtotal (${count()} items)</h3><p class="price">${money(total)}</p><button class="btn" id="pay" ${cart.length ? '' : 'disabled'}>Place order and pay</button></div></div>`;
      $('#pay').onclick = e => checkout(e.target);
    };
    main.onclick = e => {
      const { n, d } = e.target.dataset;
      if (n === undefined) return;
      const cart = getCart(), item = cart[n];
      if (+d > 0 && item.quantity >= item.stock) return toast('No more stock available');
      item.quantity += +d;
      if (d === '0' || item.quantity < 1) cart.splice(n, 1);
      setCart(cart); draw();
    };
    draw();
  },

  async orders(main) {
    main.innerHTML = `<div class="wrap"><h1>Your orders</h1><div id="list">${wait}</div></div>`;
    if (q.has('paid')) toast('Payment verified. Order placed.');
    const data = await api('/orders');
    const orders = Array.isArray(data) ? data : data.orders || [];
    const head = (label, value) => `<div><small>${label}</small>${esc(value)}</div>`;
    $('#list').innerHTML = orders.map(o => `<article class="order"><header>${head('Order placed', o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '-')}${head('Total', money(o.totalAmount))}${head('Status', o.status || 'Pending')}${o.user?.username ? head('Customer', o.user.username) : ''}${head('Order', '#' + o._id.slice(-6).toUpperCase())}</header>
      ${o.products.map(i => `<div class="row"><div><h3>${esc(i.name)}</h3><p>Quantity: ${i.quantity}</p><p>${money(i.price * i.quantity)}</p></div></div>`).join('')}</article>`).join('') || note('No orders yet.');
  },

  async profile(main) {
    main.innerHTML = wait;
    const { user } = await api('/profile');
    localStorage.setItem('user', JSON.stringify(user));
    main.innerHTML = `<div class="wrap"><h1>Your account</h1><div class="grid"><div class="card"><h3>${esc(user.username)}</h3><p>Role: ${esc(user.role || user.Role || 'Customer')}</p></div>
      <a class="card" href="orders.html"><h3>Your orders</h3><p>Check order status</p></a><a class="card" href="cart.html"><h3>Your cart</h3><p>Review and pay</p></a></div><button class="link" id="out">Sign out</button></div>`;
    $('#out').onclick = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); location.href = 'index.html'; };
  }
};

async function checkout(btn) {
  if (!token()) return location.href = 'index.html';
  const reset = () => { btn.disabled = false; btn.textContent = 'Place order and pay'; };
  btn.disabled = true; btn.textContent = 'Processing…';
  try {
    const placed = await api('/orders', { products: getCart().map(({ product, quantity }) => ({ product, quantity })) });
    const orderId = placed.orderDetails._id;
    const data = await api('/payments/create-order', { orderId });
    new window.Razorpay({
      key: data.key, amount: data.amount, currency: data.currency, order_id: data.orderId,
      name: 'My Store', description: 'Order payment', theme: { color: '#17233b' }, modal: { ondismiss: reset },
      handler: async r => {
        try {
          if (!r.razorpay_signature) throw new Error('Payment response is missing the signature');
          await api('/payments/verify', { orderId, razorpay_payment_id: r.razorpay_payment_id, razorpay_order_id: r.razorpay_order_id, razorpay_signature: r.razorpay_signature });
          localStorage.removeItem('cart');
          location.href = 'orders.html?paid=1';
        } catch (err) { toast(err.message); reset(); }
      }
    }).open();
  } catch (err) { toast(err.message); reset(); }
}

(async () => {
  const page = document.body.dataset.page, main = $('main');
  let ready;
  if (page !== 'login') { shell(); ready = loadProducts(); ready.catch(() => {}); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) add(b.dataset.add);
    if (e.target.id === 'top') scrollTo({ top: 0, behavior: 'smooth' });
  });
  try { await pages[page](main, ready); }
  catch (err) {
    main.innerHTML = err.status === 401 ? '<p class="msg">Please <a class="link" href="index.html">sign in</a> to see this page.</p>' : note(`Could not load this page: ${err.message}`);
  }
})();
