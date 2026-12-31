/* ============================================================
   Wainganga Grains — store configuration
   Edit prices, UPI ID, phone number etc. HERE, in one place.
   ============================================================ */
const CONFIG = {
  brandName: "Wainganga Grains",
  tagline: "Pure Grains. Real Goodness.",
  contactPhone: "+91 9403616281",
  contactEmail: "aryamore9403@gmail.com",
  whatsappNumber: "919403616281", // country code + number, digits only
  upiId: "aryamore9403@okhdfcbank",
  upiPayeeName: "Arya More",
  deliveryFee: 49,
  freeDeliveryAbove: 999,
  deliveryAreas: "All over India",
  coupons: {
    WELCOME10: { percentOff: 10, minSubtotal: 499, maxDiscount: 300 },
    FAMILY15:  { percentOff: 15, minSubtotal: 1999, maxDiscount: 600 },
    BULK20:    { percentOff: 20, minSubtotal: 4999, maxDiscount: 1500 },
    WAINGANGA50: { percentOff: 50, minSubtotal: 0, maxDiscount: Infinity }
  },
  products: [
    {
      id: "chinnor", name: "Chinnor Rice", badge: "A taste of Bhandara",
      tagline: "Our signature aromatic rice.",
      description: "Fine, naturally aromatic grain from the rich soils of Bhandara. Best for festive meals, pulao and special occasions.",
      packClass: "pack-chinnor", image: "assets/pack-chinnor.jpg",
      variants: [
        { pack: "1 kg",  price: 149,  mrp: 179 },
        { pack: "5 kg",  price: 649,  mrp: 799 },
        { pack: "10 kg", price: 1249, mrp: 1499 },
        { pack: "25 kg", price: 2999, mrp: 3699 }
      ]
    },
    {
      id: "everyday", name: "Premium Everyday Rice", badge: "Daily essential",
      tagline: "Carefully cleaned. Consistently graded.",
      description: "The rice your kitchen runs on — dal-chawal, khichdi and jeera rice, clean and consistent every day.",
      packClass: "pack-everyday", image: "assets/pack-everyday.jpg",
      variants: [
        { pack: "1 kg",  price: 99,   mrp: 119 },
        { pack: "5 kg",  price: 449,  mrp: 549 },
        { pack: "10 kg", price: 849,  mrp: 1049 },
        { pack: "25 kg", price: 1999, mrp: 2499 }
      ]
    },
    {
      id: "dubhraj", name: "Dubhraj Rice", badge: "Rich in taste",
      tagline: "Rich in taste. Naturally.",
      description: "A heritage variety loved for its rich, full flavour and soft, satisfying bite. Sourced from Bhandara.",
      packClass: "pack-dubhraj", image: "assets/pack-dubhraj.jpg",
      variants: [
        { pack: "1 kg",  price: 129,  mrp: 159 },
        { pack: "5 kg",  price: 549,  mrp: 679 },
        { pack: "10 kg", price: 1049, mrp: 1299 },
        { pack: "25 kg", price: 2499, mrp: 3099 }
      ]
    }
  ]
};

/* ---------- Pure cart math (also testable in Node) ---------- */
function cartSubtotal(cart) {
  return cart.reduce((sum, line) => sum + line.price * line.qty, 0);
}
function couponDiscount(code, subtotal) {
  const c = CONFIG.coupons[(code || "").trim().toUpperCase()];
  if (!c || subtotal < c.minSubtotal) return 0;
  return Math.min(Math.round(subtotal * c.percentOff / 100), c.maxDiscount);
}
function cartTotals(cart, couponCode) {
  const subtotal = cartSubtotal(cart);
  const discount = couponDiscount(couponCode, subtotal);
  const afterDiscount = subtotal - discount;
  const delivery = cart.length === 0 || afterDiscount >= CONFIG.freeDeliveryAbove
    ? 0 : CONFIG.deliveryFee;
  return { subtotal, discount, delivery, total: afterDiscount + delivery };
}
function makeOrderCode() {
  return "WG" + Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 6).toUpperCase();
}
function upiPayLink(amount, orderCode) {
  const params = new URLSearchParams({
    pa: CONFIG.upiId, pn: CONFIG.upiPayeeName,
    am: Number(amount).toFixed(2), cu: "INR", tn: orderCode
  });
  return "upi://pay?" + params.toString();
}
const inr = n => "₹" + n.toLocaleString("en-IN");

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CONFIG, cartSubtotal, couponDiscount, cartTotals, upiPayLink };
}

/* ---------- Browser storefront ---------- */
if (typeof document !== "undefined") {
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("wg-cart") || "[]"); } catch (e) { cart = []; }
  let appliedCoupon = "";
  const selectedPack = {}; // productId -> variant index (default 5 kg)

  const $ = id => document.getElementById(id);

  function saveCart() { localStorage.setItem("wg-cart", JSON.stringify(cart)); }

  function renderProducts() {
    $("products").innerHTML = CONFIG.products.map(p => {
      const idx = selectedPack[p.id] ?? 1;
      const v = p.variants[idx];
      const off = Math.round((1 - v.price / v.mrp) * 100);
      return `<article class="product">
        <div class="pack-photo"><img src="${p.image}" alt="Wainganga Grains ${p.name} 5 kg packet" loading="lazy"></div>
        <div class="product-body">
          <span class="badge">${p.badge}</span>
          <p>${p.description}</p>
          <div class="pack-sizes">${p.variants.map((variant, i) =>
            `<button type="button" data-product="${p.id}" data-variant="${i}"
              class="${i === idx ? "active" : ""}">${variant.pack}</button>`).join("")}
          </div>
          <div class="price-row">
            <span class="price">${inr(v.price)}</span>
            <span class="mrp">${inr(v.mrp)}</span>
            <span class="off">${off}% off</span>
          </div>
          <button class="btn btn-green" type="button" data-add="${p.id}">Add to Cart</button>
        </div>
      </article>`;
    }).join("");
  }

  function totalsHtml(t) {
    return `
      <div><span>Subtotal</span><span>${inr(t.subtotal)}</span></div>
      ${t.discount ? `<div><span>Coupon discount</span><span>− ${inr(t.discount)}</span></div>` : ""}
      <div><span>Delivery (${CONFIG.deliveryAreas})</span><span>${t.delivery === 0 ? "FREE" : inr(t.delivery)}</span></div>
      <div class="grand"><span>Total</span><span>${inr(t.total)}</span></div>`;
  }

  function renderCart() {
    $("cartCount").textContent = cart.reduce((n, l) => n + l.qty, 0);
    $("cartItems").innerHTML = cart.length === 0
      ? `<p class="empty">Your cart is empty.</p>`
      : cart.map((line, i) => `
        <div class="cart-line">
          <div><strong>${line.name}</strong><small>${line.pack} · ${inr(line.price)}</small></div>
          <div class="qty">
            <button type="button" data-dec="${i}">−</button><span>${line.qty}</span>
            <button type="button" data-inc="${i}">+</button>
          </div>
          <strong>${inr(line.price * line.qty)}</strong>
        </div>`).join("");
    $("cartTotals").innerHTML = totalsHtml(cartTotals(cart, appliedCoupon));
    saveCart();
  }

  function openCart() { $("cartDrawer").hidden = false; $("cartOverlay").hidden = false; }
  function closeCart() { $("cartDrawer").hidden = true; $("cartOverlay").hidden = true; }

  document.addEventListener("click", e => {
    const sizeBtn = e.target.closest("[data-variant]");
    if (sizeBtn) {
      selectedPack[sizeBtn.dataset.product] = Number(sizeBtn.dataset.variant);
      renderProducts(); return;
    }
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      const p = CONFIG.products.find(x => x.id === addBtn.dataset.add);
      const v = p.variants[selectedPack[p.id] ?? 1];
      const line = cart.find(l => l.id === p.id && l.pack === v.pack);
      if (line) line.qty++;
      else cart.push({ id: p.id, name: p.name, pack: v.pack, price: v.price, qty: 1 });
      renderCart(); openCart(); return;
    }
    const inc = e.target.closest("[data-inc]");
    if (inc) { cart[Number(inc.dataset.inc)].qty++; renderCart(); return; }
    const dec = e.target.closest("[data-dec]");
    if (dec) {
      const i = Number(dec.dataset.dec);
      cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1);
      renderCart();
    }
  });

  $("cartButton").addEventListener("click", openCart);
  $("closeCart").addEventListener("click", closeCart);
  $("cartOverlay").addEventListener("click", closeCart);

  $("couponForm").addEventListener("submit", e => {
    e.preventDefault();
    const code = $("couponInput").value.trim().toUpperCase();
    const t = cartTotals(cart, code);
    if (t.discount > 0) {
      appliedCoupon = code;
      $("couponMsg").textContent = `${code} applied — you save ${inr(t.discount)}.`;
    } else {
      appliedCoupon = "";
      const c = CONFIG.coupons[code];
      $("couponMsg").textContent = c
        ? `${code} needs a minimum order of ${inr(c.minSubtotal)}.`
        : "That coupon code is not valid.";
    }
    renderCart();
  });

  $("checkoutButton").addEventListener("click", () => {
    if (cart.length === 0) { $("couponMsg").textContent = "Add something to your cart first."; return; }
    closeCart();
    $("checkoutTotals").innerHTML = totalsHtml(cartTotals(cart, appliedCoupon));
    $("checkoutForm").hidden = false;
    $("orderSuccess").hidden = true;
    $("checkoutModal").hidden = false;
  });
  $("closeCheckout").addEventListener("click", () => { $("checkoutModal").hidden = true; });

  $("checkoutForm").addEventListener("submit", async e => {
    e.preventDefault();
    const data = new FormData(e.target);
    const t = cartTotals(cart, appliedCoupon);
    const orderCode = makeOrderCode();
    const payment = data.get("payment");
    const order = {
      code: orderCode, name: data.get("name"), phone: data.get("phone"),
      address: data.get("address"), city: data.get("city"), pin: data.get("pin"),
      items: cart, totals: t, coupon: appliedCoupon, payment,
      paymentStatus: payment === "upi" ? "pending_verification" : "cod",
      placedAt: new Date().toISOString()
    };
    // Save a copy in this browser too.
    const orders = JSON.parse(localStorage.getItem("wg-orders") || "[]");
    orders.push(order);
    localStorage.setItem("wg-orders", JSON.stringify(orders));

    // Send the order to the backend (server.js) so it is saved in
    // orders.json and visible in admin.html. If the site is hosted
    // static-only (no backend), this fails quietly and the WhatsApp
    // confirmation below is used instead.
    let savedOnServer = false;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      savedOnServer = res.ok;
    } catch (e) { savedOnServer = false; }

    const itemsText = cart.map(l => `${l.name} ${l.pack} x${l.qty}`).join(", ");
    const waText = encodeURIComponent(
      `New Wainganga Grains order ${orderCode}: ${itemsText}. Total ${inr(t.total)} ` +
      `(${payment === "upi" ? "UPI" : "Cash on Delivery"}). ${order.name}, ${order.city} ${order.pin}, ${order.phone}`);

    $("checkoutForm").hidden = true;
    $("orderSuccess").hidden = false;
    $("orderSuccess").innerHTML = `
      <h3>Order placed — ${orderCode}</h3>
      <p>Thank you, ${order.name}. Your total is <strong>${inr(t.total)}</strong>.</p>
      <p><small>${savedOnServer
        ? "Your order is saved with us."
        : "Please confirm your order on WhatsApp so we receive it."}
        Any question? Email <a href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a>
        or call ${CONFIG.contactPhone}.</small></p>
      ${payment === "upi" ? `
      <div class="upi-box">
        <div>Pay <strong>${inr(t.total)}</strong> to ${CONFIG.upiPayeeName}</div>
        <div class="upi-id">${CONFIG.upiId}</div>
        <div>
          <button class="copy-btn" type="button" id="copyUpi">Copy UPI ID</button>
          <a class="btn btn-gold" href="${upiPayLink(t.total, orderCode)}">Pay ${inr(t.total)} with UPI app</a>
        </div>
        <p>After paying, share your payment screenshot / UTR on WhatsApp
           <a href="https://wa.me/${CONFIG.whatsappNumber}?text=${waText}" target="_blank" rel="noopener">${CONFIG.contactPhone}</a>.
           Your order stays <strong>pending verification</strong> until we confirm receipt.</p>
      </div>` : `
      <p>Please keep <strong>${inr(t.total)}</strong> ready — pay in cash when your rice is delivered.</p>
      <p>Confirm your order on WhatsApp:
         <a href="https://wa.me/${CONFIG.whatsappNumber}?text=${waText}" target="_blank" rel="noopener">${CONFIG.contactPhone}</a></p>`}
    `;
    const copyBtn = $("copyUpi");
    if (copyBtn) copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(CONFIG.upiId);
      copyBtn.textContent = "Copied ✓";
    });
    cart = []; appliedCoupon = ""; $("couponInput").value = ""; $("couponMsg").textContent = "";
    renderCart();
  });

  $("enquiryForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const text = encodeURIComponent(
      `Bulk enquiry — Wainganga Grains\nName: ${d.get("name")}\nPhone: ${d.get("phone")}\n` +
      `City: ${d.get("city")}\nRequirement: ${d.get("message")}`);
    // WhatsApp first; if pop-ups are blocked, email us instead.
    const opened = window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, "_blank");
    if (!opened) {
      window.location.href =
        `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent("Bulk enquiry — Wainganga Grains")}` +
        `&body=${text}`;
    }
  });

  renderProducts();
  renderCart();
}
