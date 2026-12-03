const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) =>
  Array.from(scope.querySelectorAll(selector));

const body = document.body;
const CART_KEY = "kedai-senja-cart-v1";

const rupiah = (value) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char];
  });

const refreshIcons = () => {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
};

const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const header = $("#site-header");
const backTop = $("#back-top");

const onScroll = () => {
  const y = window.scrollY;
  if (header) header.classList.toggle("is-scrolled", y > 10);
  if (backTop) backTop.classList.toggle("is-visible", y > 600);
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const menuToggle = $("#menu-toggle");
const navLinks = $(".nav-links");

const closeNav = () => {
  if (!navLinks) return;
  navLinks.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) {
    menuToggle.innerHTML = '<i data-lucide="menu"></i>';
    refreshIcons();
  }
};

menuToggle?.addEventListener("click", () => {
  if (!navLinks) return;
  const open = navLinks.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
  refreshIcons();
});

navLinks?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeNav();
});

const toastStack = $("#toast-stack");

const toast = (message) => {
  if (!toastStack) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<i data-lucide="check"></i><span>${escapeHtml(
    message
  )}</span>`;
  toastStack.appendChild(el);
  refreshIcons();
  window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    el.style.transition = "opacity .3s ease, transform .3s ease";
    window.setTimeout(() => el.remove(), 320);
  }, 2600);
};

let cart = [];

try {
  const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  if (Array.isArray(saved)) {
    cart = saved.filter(
      (item) => item && item.id && Number(item.price) > 0 && item.qty > 0
    );
  }
} catch (error) {
  cart = [];
}

const saveCart = () => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    /* storage unavailable */
  }
};

const cartDrawer = $("#cart-drawer");
const cartOverlay = $("#cart-overlay");
const cartToggle = $("#cart-toggle");
const cartItemsEl = $("#cart-items");
const cartSubtotalEl = $("#cart-subtotal");
const cartCountEl = $("#cart-count");

const cartTotalQty = () =>
  cart.reduce((sum, item) => sum + Number(item.qty), 0);
const cartSubtotal = () =>
  cart.reduce((sum, item) => sum + Number(item.qty) * Number(item.price), 0);

const syncScrollLock = () => {
  const locked = Boolean(
    document.querySelector(".cart-drawer.is-open, .modal-overlay.is-open")
  );
  body.classList.toggle("no-scroll", locked);
};

const renderCart = () => {
  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <span class="empty-icon"><i data-lucide="shopping-bag"></i></span>
        <h3>Keranjangmu masih kosong</h3>
        <p>Yuk pilih kopi atau camilan favoritmu dulu.</p>
        <a href="index.html#menu" class="btn btn-outline btn-sm" data-close-cart>Lihat menu</a>
      </div>`;
  } else {
    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item" data-id="${escapeHtml(item.id)}">
        <img src="${escapeHtml(item.img)}" alt="${escapeHtml(
          item.name
        )}" loading="lazy" />
        <div class="cart-item-info">
          <div class="cart-item-top">
            <h3>${escapeHtml(item.name)}</h3>
            <button class="remove-btn" data-remove="${escapeHtml(
              item.id
            )}" aria-label="Hapus ${escapeHtml(item.name)}">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
          <p class="cart-item-price">${rupiah(item.price)}</p>
          <div class="qty">
            <button data-dec="${escapeHtml(
              item.id
            )}" aria-label="Kurangi jumlah ${escapeHtml(item.name)}">&minus;</button>
            <span>${item.qty}</span>
            <button data-inc="${escapeHtml(
              item.id
            )}" aria-label="Tambah jumlah ${escapeHtml(item.name)}">+</button>
          </div>
        </div>
      </div>`
      )
      .join("");
  }

  if (cartSubtotalEl) cartSubtotalEl.textContent = rupiah(cartSubtotal());
  if (cartCountEl) {
    const qty = cartTotalQty();
    cartCountEl.textContent = qty;
    cartCountEl.hidden = qty === 0;
  }

  refreshIcons();
};

let lastFocused = null;

const openCart = () => {
  if (!cartDrawer) return;
  lastFocused = document.activeElement;
  cartDrawer.classList.add("is-open");
  cartOverlay?.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartToggle?.setAttribute("aria-expanded", "true");
  syncScrollLock();
  $("#cart-close")?.focus();
};

const closeCart = () => {
  if (!cartDrawer) return;
  cartDrawer.classList.remove("is-open");
  cartOverlay?.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartToggle?.setAttribute("aria-expanded", "false");
  syncScrollLock();
  if (lastFocused instanceof HTMLElement) lastFocused.focus();
};

const productFromCard = (card) => ({
  id: card.dataset.id,
  name: card.dataset.name,
  price: Number(card.dataset.price),
  original: Number(card.dataset.original) || null,
  cat: card.dataset.cat,
  rating: card.dataset.rating,
  reviews: card.dataset.reviews,
  img: card.dataset.img,
  desc: card.dataset.desc,
});

const addToCart = (product, qty = 1) => {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ ...product, qty });
  }
  saveCart();
  renderCart();
  toast(`${product.name} ditambahkan ke keranjang`);
};

const changeQty = (id, delta) => {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  saveCart();
  renderCart();
};

const removeFromCart = (id) => {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
};

cartToggle?.addEventListener("click", () => {
  if (cartDrawer?.classList.contains("is-open")) {
    closeCart();
  } else {
    openCart();
  }
});

$("#cart-close")?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);

cartItemsEl?.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    removeFromCart(remove.dataset.remove);
    return;
  }

  const inc = event.target.closest("[data-inc]");
  if (inc) {
    changeQty(inc.dataset.inc, 1);
    return;
  }

  const dec = event.target.closest("[data-dec]");
  if (dec) {
    changeQty(dec.dataset.dec, -1);
    return;
  }

  if (event.target.closest("[data-close-cart]")) closeCart();
});

$("#checkout-btn")?.addEventListener("click", () => {
  if (cart.length === 0) {
    toast("Keranjang masih kosong. Pilih menu dulu, ya.");
    return;
  }
  toast("Pesanan diterima. Silakan lanjutkan pembayaran di kasir.");
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

const modal = $("#product-modal");
const modalImg = $("#modal-img");
const modalCat = $("#modal-cat");
const modalTitle = $("#modal-title");
const modalRating = $("#modal-rating");
const modalDesc = $("#modal-desc");
const modalPrice = $("#modal-price");
const modalAdd = $("#modal-add");

let activeProduct = null;
let lastModalFocus = null;

const openProductModal = (card) => {
  if (!modal) return;
  lastModalFocus = document.activeElement;
  activeProduct = productFromCard(card);

  if (modalImg) {
    modalImg.src = activeProduct.img;
    modalImg.alt = activeProduct.name;
  }
  if (modalCat) modalCat.textContent = activeProduct.cat;
  if (modalTitle) modalTitle.textContent = activeProduct.name;
  if (modalRating) {
    modalRating.innerHTML = `<span aria-hidden="true">★</span> ${escapeHtml(
      activeProduct.rating
    )} · ${escapeHtml(activeProduct.reviews)} ulasan`;
  }
  if (modalDesc) modalDesc.textContent = activeProduct.desc;
  if (modalPrice) {
    modalPrice.innerHTML =
      rupiah(activeProduct.price) +
      (activeProduct.original
        ? ` <s>${rupiah(activeProduct.original)}</s>`
        : "");
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  syncScrollLock();
  $("#modal-close")?.focus();
};

const closeProductModal = () => {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  syncScrollLock();
  if (lastModalFocus instanceof HTMLElement) lastModalFocus.focus();
};

$("#modal-close")?.addEventListener("click", closeProductModal);

modal?.addEventListener("click", (event) => {
  if (event.target === modal) closeProductModal();
});

modalAdd?.addEventListener("click", () => {
  if (!activeProduct) return;
  addToCart(activeProduct);
  closeProductModal();
  openCart();
});

document.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    const card = addBtn.closest(".product-card");
    if (card) addToCart(productFromCard(card));
    return;
  }

  const detailBtn = event.target.closest("[data-detail]");
  if (detailBtn) {
    const card = detailBtn.closest(".product-card");
    if (card) openProductModal(card);
  }
});

const searchPanel = $("#search-panel");
const searchInput = $("#search-input");
const searchResults = $("#search-results");
const searchToggle = $("#search-toggle");
const searchClose = $("#search-close");

const openSearch = () => {
  if (!searchPanel) return;
  searchPanel.classList.add("is-open");
  searchToggle?.setAttribute("aria-expanded", "true");
  renderSearch(searchInput?.value || "");
  window.setTimeout(() => searchInput?.focus(), 60);
};

const closeSearch = () => {
  if (!searchPanel) return;
  searchPanel.classList.remove("is-open");
  searchToggle?.setAttribute("aria-expanded", "false");
};

const renderSearch = (query) => {
  if (!searchResults) return;
  const term = query.trim().toLowerCase();
  const cards = $$(".product-card");

  if (cards.length === 0) {
    searchResults.innerHTML = `<p class="search-empty">Pencarian menu tersedia di halaman beranda. <a href="index.html#menu">Buka menu</a></p>`;
    return;
  }

  if (!term) {
    searchResults.innerHTML = `<p class="search-empty">Ketik nama kopi, roti, atau makanan untuk mulai mencari.</p>`;
    return;
  }

  const matches = cards
    .filter((card) =>
      `${card.dataset.name} ${card.dataset.cat} ${card.dataset.desc}`
        .toLowerCase()
        .includes(term)
    )
    .slice(0, 6);

  if (matches.length === 0) {
    searchResults.innerHTML = `<p class="search-empty">Tidak ada hasil untuk “${escapeHtml(
      query
    )}”. Coba kata lain seperti “latte” atau “croissant”.</p>`;
    return;
  }

  searchResults.innerHTML = matches
    .map(
      (card) => `
      <button class="search-result" data-target="${escapeHtml(
        card.dataset.id
      )}">
        <img src="${escapeHtml(card.dataset.img)}" alt="${escapeHtml(
        card.dataset.name
      )}" loading="lazy" />
        <span>
          <strong>${escapeHtml(card.dataset.name)}</strong>
          <span>${escapeHtml(card.dataset.cat)} · ${rupiah(
        card.dataset.price
      )}</span>
        </span>
      </button>`
    )
    .join("");

  refreshIcons();
};

searchToggle?.addEventListener("click", () => {
  if (searchPanel?.classList.contains("is-open")) {
    closeSearch();
  } else {
    openSearch();
  }
});

searchClose?.addEventListener("click", closeSearch);
searchInput?.addEventListener("input", (event) =>
  renderSearch(event.target.value)
);

searchResults?.addEventListener("click", (event) => {
  const result = event.target.closest(".search-result");
  if (!result) return;

  const card = document.querySelector(
    `.product-card[data-id="${result.dataset.target}"]`
  );
  closeSearch();
  if (!card) return;

  card.scrollIntoView({ behavior: "smooth", block: "center" });
  card.classList.add("is-highlight");
  window.setTimeout(() => card.classList.remove("is-highlight"), 1400);
  window.setTimeout(() => openProductModal(card), 380);
});

document.addEventListener("click", (event) => {
  if (!searchPanel?.classList.contains("is-open")) return;
  if (
    searchPanel.contains(event.target) ||
    searchToggle?.contains(event.target)
  ) {
    return;
  }
  closeSearch();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (modal?.classList.contains("is-open")) {
    closeProductModal();
    return;
  }
  if (cartDrawer?.classList.contains("is-open")) {
    closeCart();
    return;
  }
  if (searchPanel?.classList.contains("is-open")) {
    closeSearch();
  }
});

const bookingForm = $("#booking-form");
bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.checkValidity()) {
    bookingForm.reportValidity();
    return;
  }
  toast("Reservasi terkirim. Kami akan konfirmasi lewat WhatsApp.");
  bookingForm.reset();
});

const contactForm = $("#contact-form");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }
  toast("Pesan terkirim. Terima kasih sudah menghubungi kami.");
  contactForm.reset();
});

const bookingDate = $("#booking-tanggal");
if (bookingDate) {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  bookingDate.min = local.toISOString().slice(0, 10);
}

const setupReveal = () => {
  const items = $$(".reveal");
  if (items.length === 0) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  $$(".product-grid").forEach((grid) => {
    $$(".reveal", grid).forEach((item, index) => {
      item.style.setProperty("--delay", `${Math.min(index, 5) * 0.06}s`);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((item) => observer.observe(item));
};

renderCart();
setupReveal();
refreshIcons();
