/* =========================================
   BRAZA STORE — JAVASCRIPT
   Modern · Interactive · Premium
   ========================================= */

'use strict';

// ─── LOADER ───────────────────────────────
const loader = document.getElementById('loader');

window.addEventListener('load', () => {
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    initReveal();
  }, 1800);
});

document.body.style.overflow = 'hidden';

// ─── HEADER SCROLL ────────────────────────
const header = document.getElementById('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;

  if (y > 20) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  // Active nav link
  updateActiveNav();

  lastScroll = y;
}, { passive: true });

function updateActiveNav() {
  const sections = ['home', 'colecao', 'sobre', 'contato'];
  const scrollY = window.scrollY + 120;

  sections.forEach(id => {
    const section = document.getElementById(id);
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (!section || !link) return;

    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (scrollY >= top && scrollY < bottom) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}

// ─── MOBILE MENU ──────────────────────────
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('[data-close]');

menuToggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  menuToggle.classList.toggle('open', isOpen);
  document.body.classList.toggle('menu-open', isOpen);
});

mobileLinks.forEach(link => {
  link.addEventListener('click', closeMenu);
});

function closeMenu() {
  mobileMenu.classList.remove('open');
  menuToggle.classList.remove('open');
  document.body.classList.remove('menu-open');
}

// ─── SMOOTH SCROLL ────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    closeMenu();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ─── COUNTDOWN TIMER ──────────────────────
(function initCountdown() {
  // Set target 24 hours from now (stored in sessionStorage to persist on refresh)
  let target = sessionStorage.getItem('brazaCountdown');

  if (!target) {
    target = Date.now() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 47 * 1000;
    sessionStorage.setItem('brazaCountdown', target);
  } else {
    target = parseInt(target);
  }

  const hEl = document.getElementById('hours');
  const mEl = document.getElementById('minutes');
  const sEl = document.getElementById('seconds');

  function update() {
    const diff = Math.max(0, target - Date.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if (hEl) hEl.textContent = String(h).padStart(2, '0');
    if (mEl) mEl.textContent = String(m).padStart(2, '0');
    if (sEl) sEl.textContent = String(s).padStart(2, '0');

    if (diff > 0) requestAnimationFrame(update);
  }

  update();
})();

// ─── REVEAL ANIMATIONS ────────────────────
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');

  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const siblings = entry.target.closest('.products-grid, .reviews-grid, .trust-grid, .about-features')
          ?.querySelectorAll('.reveal') ?? [];

        let delay = 0;
        siblings.forEach((el, idx) => {
          if (el === entry.target) delay = idx * 80;
        });

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

// ─── CART SYSTEM ──────────────────────────
let cart = JSON.parse(localStorage.getItem('brazaCart') || '[]');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartTotal = document.getElementById('cartTotal');
const cartShopLink = document.getElementById('cartShopLink');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

const JERSEY_ICONS = {
  1: '🔴⚫', 2: '⚫⚪', 3: '💚', 4: '🔴⚫⚪',
  5: '⚪', 6: '⚫⚪', 7: '🇧🇷'
};

// Open cart
cartBtn.addEventListener('click', () => openCart());
if (cartShopLink) cartShopLink.addEventListener('click', () => closeCart());

// Close cart
cartClose.addEventListener('click', () => closeCart());
cartOverlay.addEventListener('click', () => closeCart());

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeCart();
});

function openCart() {
  cartDrawer.classList.add('open');
  document.body.classList.add('menu-open');
  renderCart();
}

function closeCart() {
  cartDrawer.classList.remove('open');
  document.body.classList.remove('menu-open');
}

window.addToCart = function(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  saveCart();
  updateCartCount();
  showToast(`${name} adicionada ao carrinho!`);
  // Micro-animation on cart button
  cartBtn.style.transform = 'scale(1.3)';
  setTimeout(() => cartBtn.style.transform = '', 300);
};

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartCount();
  renderCart();
}

function saveCart() {
  localStorage.setItem('brazaCart', JSON.stringify(cart));
}

function updateCartCount() {
  const total = cart.reduce((acc, i) => acc + (i.qty || 1), 0);
  cartCount.textContent = total;
  if (total > 0) {
    cartCount.classList.add('visible');
  } else {
    cartCount.classList.remove('visible');
  }
}

function renderCart() {
  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <i class="fas fa-shopping-bag"></i>
        <p>Seu carrinho está vazio</p>
        <a href="#colecao" class="btn-primary" style="margin-top:8px" onclick="closeCart()">Ver Coleção</a>
      </div>
    `;
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-thumb">${JERSEY_ICONS[item.id] || '⚽'}</div>
      <div style="flex:1">
        <div class="cart-item-name">${item.name}</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.35);margin-top:2px">Qtd: ${item.qty || 1}</div>
      </div>
      <div class="cart-item-price">R$ ${((item.price * (item.qty || 1))).toFixed(2).replace('.', ',')}</div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');

  const total = cart.reduce((acc, i) => acc + i.price * (i.qty || 1), 0);
  if (cartTotal) cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  if (cartFooter) cartFooter.style.display = 'block';
}

// ─── TOAST ────────────────────────────────
let toastTimeout;
function showToast(msg) {
  if (toastMsg) toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ─── INIT ON DOM READY ────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  // Card stack hover parallax
  const cardStack = document.querySelector('.hero-card-stack');
  if (cardStack) {
    document.addEventListener('mousemove', (e) => {
      const rect = document.body.getBoundingClientRect();
      const xPercent = (e.clientX / window.innerWidth - 0.5) * 2;
      const yPercent = (e.clientY / window.innerHeight - 0.5) * 2;
      const cardFront = cardStack.querySelector('.card-front');
      const cardMid = cardStack.querySelector('.card-mid');
      if (cardFront) {
        cardFront.style.transform = `rotate(3deg) translate(${xPercent * 8}px, ${yPercent * 6}px)`;
      }
      if (cardMid) {
        cardMid.style.transform = `rotate(-4deg) translate(${xPercent * 5}px, ${yPercent * 4}px) translateX(10px)`;
      }
    });
  }

  // Stock bar animations — run on scroll into view
  const stockFills = document.querySelectorAll('.stock-fill');
  const stockObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const targetWidth = fill.style.width;
        fill.style.width = '0';
        setTimeout(() => { fill.style.transition = 'width 1.2s cubic-bezier(0.4,0,0.2,1)'; fill.style.width = targetWidth; }, 100);
        stockObserver.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  stockFills.forEach(f => stockObserver.observe(f));

  // Trophy hover animation
  document.querySelectorAll('.cup').forEach((cup, i) => {
    cup.addEventListener('mouseenter', () => {
      cup.style.opacity = '1';
      cup.style.filter = 'none';
      cup.style.transform = 'scale(1.2) translateY(-4px)';
    });
    cup.addEventListener('mouseleave', () => {
      if (!cup.classList.contains('active')) {
        cup.style.opacity = '';
        cup.style.filter = '';
        cup.style.transform = '';
      } else {
        cup.style.transform = '';
      }
    });
  });

  // Newsletter form
  const newsletterBtn = document.querySelector('.newsletter-form button');
  const newsletterInput = document.querySelector('.newsletter-form input');
  if (newsletterBtn && newsletterInput) {
    newsletterBtn.addEventListener('click', () => {
      const email = newsletterInput.value.trim();
      if (!email || !email.includes('@')) {
        newsletterInput.style.borderColor = '#dc2626';
        setTimeout(() => newsletterInput.style.borderColor = '', 1500);
        return;
      }
      showToast('Inscrição realizada com sucesso! 🇧🇷');
      newsletterInput.value = '';
    });
  }

  // Ticker pause on hover
  const ticker = document.querySelector('.ticker');
  if (ticker) {
    ticker.addEventListener('mouseenter', () => ticker.style.animationPlayState = 'paused');
    ticker.addEventListener('mouseleave', () => ticker.style.animationPlayState = '');
  }

  // Cursor glow effect (desktop only)
  if (window.matchMedia('(hover: hover)').matches) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed;
      width: 300px; height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%,-50%);
      transition: transform 0.1s ease;
      will-change: transform;
    `;
    document.body.appendChild(glow);

    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  // Buy button interaction
  document.querySelectorAll('.buy-btn, .overlay-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.style.transform = 'scale(0.95)';
      setTimeout(() => this.style.transform = '', 200);
    });
  });

  // Stagger product cards on load
  setTimeout(() => {
    document.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.transitionDelay = `${i * 60}ms`;
    });
  }, 2000);
});

// ─── PERFORMANCE: preload images ──────────
// (No actual image files, using CSS art, so nothing to preload)

// ─── SEO: structured data ─────────────────
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Store",
  "name": "Braza Store",
  "description": "Loja premium de camisas de futebol brasileiras. Flamengo, Corinthians, Palmeiras, São Paulo, Santos, Vasco e Seleção Brasileira.",
  "url": window.location.origin,
  "currenciesAccepted": "BRL",
  "priceRange": "R$ 229 - R$ 299",
  "areaServed": "BR",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Coleção Exclusiva",
    "numberOfItems": 7
  }
};

const sdScript = document.createElement('script');
sdScript.type = 'application/ld+json';
sdScript.textContent = JSON.stringify(structuredData);
document.head.appendChild(sdScript);
