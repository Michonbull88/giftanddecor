const PRODUCTS = [
  {id:1,name:'9" Unicorn Party Plate',category:'Tableware',price:24.99,stock:38,image:'assets/unicorn-plate.png'},
  {id:2,name:'Unicorn Party Napkins',category:'Tableware',price:24.99,stock:21,image:'assets/unicorn-napkins.png'},
  {id:3,name:'Unicorn Paper Cups',category:'Tableware',price:24.99,stock:12,image:'assets/unicorn-cups.png'},
  {id:4,name:'Unicorn Table Cover',category:'Tableware',price:49.99,stock:7,image:'assets/unicorn-tablecover.png'},
  {id:5,name:'Unicorn Headband',category:'Accessories',price:19.99,stock:18,image:'assets/unicorn-headband.png'},
  {id:6,name:'Rainbow Star Wand',category:'Accessories',price:19.99,stock:25,image:'assets/unicorn-starwand.png'},
  {id:7,name:'Unicorn Party Bags',category:'Accessories',price:29.99,stock:14,image:'assets/unicorn-partybags.png'},
  {id:8,name:'Birthday Girl Badge',category:'Accessories',price:14.99,stock:6,image:'assets/birthday-badge.png'}
];

let activeFilter = 'all';
let searchTerm = '';
let quantities = {};
let cart = JSON.parse(localStorage.getItem('pwsCart') || '[]');

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const money = n => new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(n);

function showToast(message){
  const toast = $('#toast');
  if(!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(()=>toast.classList.remove('show'),2200);
}

function renderProducts(){
  const grid = $('#productGrid');
  if(!grid) return;
  let list = PRODUCTS.filter(p => (activeFilter==='all' || p.category===activeFilter) &&
    p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const sort = $('#sortProducts')?.value || 'featured';
  if(sort==='price-low') list.sort((a,b)=>a.price-b.price);
  if(sort==='price-high') list.sort((a,b)=>b.price-a.price);
  if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name));

  grid.innerHTML = list.map(p=>{
    const q = quantities[p.id] || 1;
    return `<article class="product-card">
      <div class="product-image">
        <span class="stock-badge ${p.stock<10?'low':''}">${p.stock} in stock</span>
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3>${p.name}</h3>
        <strong class="product-price">${money(p.price)}</strong>
        <div class="card-actions">
          <div class="qty-control">
            <button type="button" data-qty-minus="${p.id}">−</button><span>${q}</span><button type="button" data-qty-plus="${p.id}">+</button>
          </div>
          <button class="add-btn" data-add="${p.id}">ADD TO CART</button>
        </div>
      </div>
    </article>`;
  }).join('');
  $('#emptyState').hidden = list.length>0;
  attachProductEvents();
}

function attachProductEvents(){
  $$('[data-qty-minus]').forEach(btn=>btn.onclick=()=> {
    const id=+btn.dataset.qtyMinus; quantities[id]=Math.max(1,(quantities[id]||1)-1); renderProducts();
  });
  $$('[data-qty-plus]').forEach(btn=>btn.onclick=()=> {
    const id=+btn.dataset.qtyPlus; const p=PRODUCTS.find(x=>x.id===id); quantities[id]=Math.min(p.stock,(quantities[id]||1)+1); renderProducts();
  });
  $$('[data-add]').forEach(btn=>btn.onclick=()=>addToCart(+btn.dataset.add, quantities[+btn.dataset.add]||1));
}

function addToCart(id,qty=1){
  const p=PRODUCTS.find(x=>x.id===id); if(!p) return;
  const item=cart.find(x=>x.id===id);
  if(item) item.qty=Math.min(p.stock,item.qty+qty); else cart.push({id,qty:Math.min(qty,p.stock)});
  saveCart(); renderCart(); showToast(`${p.name} added to cart`);
}

function saveCart(){ localStorage.setItem('pwsCart',JSON.stringify(cart)); }

function changeCartQty(id,delta){
  const p=PRODUCTS.find(x=>x.id===id); const item=cart.find(x=>x.id===id); if(!item||!p)return;
  item.qty=Math.max(0,Math.min(p.stock,item.qty+delta));
  if(item.qty===0) cart=cart.filter(x=>x.id!==id);
  saveCart(); renderCart();
}
function removeCart(id){cart=cart.filter(x=>x.id!==id);saveCart();renderCart();}

function cartMarkup(){
  return cart.map(item=>{
    const p=PRODUCTS.find(x=>x.id===item.id); if(!p)return '';
    return `<div class="cart-item">
      <img src="${p.image}" alt="">
      <div><h4>${p.name}</h4><small>${money(p.price)}</small>
        <div class="cart-item-controls"><button data-cart-minus="${p.id}">−</button><span>${item.qty}</span><button data-cart-plus="${p.id}">+</button></div>
      </div>
      <button class="remove-item" data-remove="${p.id}" aria-label="Remove">×</button>
    </div>`;
  }).join('');
}

function renderCart(){
  const count=cart.reduce((n,i)=>n+i.qty,0);
  const subtotal=cart.reduce((n,i)=>{const p=PRODUCTS.find(x=>x.id===i.id);return n+(p?p.price*i.qty:0)},0);
  ['#cartCount','#desktopCartCount'].forEach(s=>{if($(s))$(s).textContent=count});
  ['#desktopSubtotal','#mobileSubtotal','#checkoutSubtotal'].forEach(s=>{if($(s))$(s).textContent=money(subtotal)});
  const markup=cartMarkup();
  if($('#desktopCartItems')) $('#desktopCartItems').innerHTML=markup;
  if($('#mobileCartItems')) $('#mobileCartItems').innerHTML=markup;
  if($('#checkoutItems')) $('#checkoutItems').innerHTML=markup;
  if($('#desktopCartEmpty')) $('#desktopCartEmpty').style.display=cart.length?'none':'flex';
  if($('#mobileCartEmpty')) $('#mobileCartEmpty').style.display=cart.length?'none':'flex';
  attachCartEvents();
}
function attachCartEvents(){
  $$('[data-cart-minus]').forEach(b=>b.onclick=()=>changeCartQty(+b.dataset.cartMinus,-1));
  $$('[data-cart-plus]').forEach(b=>b.onclick=()=>changeCartQty(+b.dataset.cartPlus,1));
  $$('[data-remove]').forEach(b=>b.onclick=()=>removeCart(+b.dataset.remove));
}

function openDrawer(){
  $('#cartDrawer')?.classList.add('open'); $('#drawerBackdrop')?.classList.add('open');
  $('#cartDrawer')?.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
}
function closeDrawer(){
  $('#cartDrawer')?.classList.remove('open'); $('#drawerBackdrop')?.classList.remove('open');
  $('#cartDrawer')?.setAttribute('aria-hidden','true'); document.body.style.overflow='';
}
function openModal(id){
  const m=document.getElementById(id); if(!m)return;
  m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  if(id==='checkoutModal') renderCart();
}
function closeModal(id){
  const m=document.getElementById(id);if(!m)return;
  m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.style.overflow='';
}

function startCheckout(){
  if(!cart.length){showToast('Your cart is empty');return;}
  closeDrawer();openModal('checkoutModal');
}

document.addEventListener('DOMContentLoaded',()=>{
  if($('#year')) $('#year').textContent=new Date().getFullYear();
  renderProducts();renderCart();

  $('#mobileMenuBtn')?.addEventListener('click',()=>$('#categoryNav')?.classList.toggle('open'));
  $('#cartTrigger')?.addEventListener('click',openDrawer);
  $('#closeCart')?.addEventListener('click',closeDrawer);
  $('#drawerBackdrop')?.addEventListener('click',closeDrawer);
  $('#checkoutBtn')?.addEventListener('click',startCheckout);
  $('#mobileCheckoutBtn')?.addEventListener('click',startCheckout);

  ['tradeLoginBtn','accountBtn','tradeBannerBtn','footerLoginBtn'].forEach(id=>document.getElementById(id)?.addEventListener('click',()=>openModal('loginModal')));
  $$('[data-close-modal]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.closeModal)));
  $$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id)}));

  $('#loginForm')?.addEventListener('submit',e=>{e.preventDefault();showToast('Demo login submitted');closeModal('loginModal')});
  $('#registerTradeBtn')?.addEventListener('click',()=>showToast('Connect this to your trade registration form'));

  $('#checkoutForm')?.addEventListener('submit',e=>{
    e.preventDefault();
    showToast('Demo order placed — connect your live gateway to launch');
    cart=[];saveCart();renderCart();closeModal('checkoutModal');
  });

  $('#searchForm')?.addEventListener('submit',e=>{e.preventDefault();searchTerm=$('#searchInput').value.trim();renderProducts();document.querySelector('#shop')?.scrollIntoView()});
  $('#searchInput')?.addEventListener('input',e=>{searchTerm=e.target.value.trim();renderProducts()});
  $('#sortProducts')?.addEventListener('change',renderProducts);

  $$('.pill,[data-filter].category-link').forEach(btn=>btn.addEventListener('click',()=>{
    if(!btn.dataset.filter)return;
    activeFilter=btn.dataset.filter;
    $$('.pill').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));
    $$('[data-filter].category-link').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));
    renderProducts();
    if(btn.classList.contains('category-link')) document.querySelector('#shop')?.scrollIntoView();
  }));

  $$('[data-jump-filter]').forEach(btn=>btn.addEventListener('click',()=>{
    activeFilter=btn.dataset.jumpFilter;
    $$('.pill').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));
    renderProducts();document.querySelector('#shop')?.scrollIntoView();
  }));

  $$('.quote-design-btn').forEach(btn=>btn.addEventListener('click',()=>{
    const select=$('#designSelect');if(select)select.value=btn.dataset.design;
    document.querySelector('#quote')?.scrollIntoView();
  }));
  $('#balloonQuoteForm')?.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const client=data.get('client')||'Customer';
    showToast(`Thank you ${client} — demo quote request captured`);
    e.currentTarget.reset();
  });

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeDrawer();$$('.modal.open').forEach(m=>closeModal(m.id));}
  });
});
