/* ==================================================
   Reely Cookies & Cakes — Interacciones del pedido
   ================================================== */

const prices = { Grande: 15000, Pequeña: 8000 };
const toppingIcons = {
  "Almendra": "🌰",
  "Chocolate Blanco": "🤍",
  "Chocolate Negro": "🍫",
  "Galleta Milo": "🍪",
  "Galleta Oreo": "🖤"
};

let quantity = 1;
let cart = [];

const formatPrice = (value) => new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
}).format(value).replace("COP", "$").trim();

const getSelected = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value;

function initializeSelectedCards() {
  document.querySelectorAll(".selectable-card").forEach((card) => {
    const input = card.querySelector("input");
    card.classList.toggle("selected", input.checked);
  });
}

function updateSelectionCard(input) {
  const groupName = input.name;
  document.querySelectorAll(`input[name="${groupName}"]`).forEach((radio) => {
    radio.closest(".selectable-card").classList.toggle("selected", radio.checked);
  });
}

function updatePreview() {
  const size = getSelected("size");
  const filling = getSelected("filling");
  const topping = getSelected("topping");
  const unitPrice = prices[size];
  const subtotal = unitPrice * quantity;

  document.querySelector("#previewImage").src = size === "Grande"
    ? "img/cookie-grande.png"
    : "img/cookie-pequena.png";
  document.querySelector("#previewImage").alt = `Galleta ${size.toLowerCase()} con relleno de ${filling}`;
  document.querySelector("#previewTopping").textContent = toppingIcons[topping];

  document.querySelector("#summarySize").textContent = size;
  document.querySelector("#summaryFilling").textContent = filling;
  document.querySelector("#summaryTopping").textContent = topping;
  document.querySelector("#summaryQuantity").textContent = quantity;
  document.querySelector("#unitPrice").textContent = formatPrice(unitPrice);
  document.querySelector("#subtotal").textContent = formatPrice(subtotal);
  renderQuantityCookies();
}

function renderQuantityCookies() {
  const preview = document.querySelector("#quantityCookies");
  const cookies = document.createDocumentFragment();

  for (let index = 0; index < quantity; index += 1) {
    const cookie = document.createElement("img");
    cookie.src = "img/cookie-pequena.png";
    cookie.alt = "";
    cookie.draggable = false;
    cookies.append(cookie);
  }

  preview.replaceChildren(cookies);
}

function resetConfigurator() {
  quantity = 1;
  document.querySelector('input[name="size"][value="Grande"]').checked = true;
  document.querySelector('input[name="filling"][value="Arequipe"]').checked = true;
  document.querySelector('input[name="topping"][value="Almendra"]').checked = true;
  document.querySelector("#quantity").textContent = quantity;
  initializeSelectedCards();
  updatePreview();
}

function renderCart() {
  const cartList = document.querySelector("#cartList");
  const cartCount = document.querySelector("#cartCount");
  const grandTotal = document.querySelector("#grandTotal");

  if (cart.length === 0) {
    cartList.innerHTML = `
      <div class="empty-cart">
        <span>🍪</span>
        <p>Aún no has agregado galletas.</p>
      </div>`;
  } else {
    cartList.innerHTML = cart.map((item, index) => `
      <article class="cart-item">
        <div class="cart-item__image">
          <img src="${item.size === "Grande" ? "img/cookie-grande.png" : "img/cookie-pequena.png"}" alt="Galleta ${item.size}">
        </div>
        <div class="cart-item__details">
          <strong>Galleta #${index + 1} — ${item.size}</strong>
          <span>Relleno: ${item.filling} · Topping: ${item.topping} · ${item.quantity} unidad(es)</span>
        </div>
        <div class="cart-item__price">
          <strong>${formatPrice(item.subtotal)}</strong>
          <button class="remove-item" type="button" data-index="${index}" aria-label="Eliminar galleta ${index + 1}">Eliminar</button>
        </div>
      </article>`).join("");
  }

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.subtotal, 0);
  cartCount.textContent = `${totalItems} galleta${totalItems === 1 ? "" : "s"}`;
  grandTotal.textContent = formatPrice(total);
  updateWhatsAppLink(total);
}

function updateWhatsAppLink(total) {
  const link = document.querySelector("#whatsappButton");
  let message = "Hola Reely 🍪\n\nMi pedido es:";

  if (cart.length === 0) {
    message += "\n\nAún no he agregado combinaciones al pedido.";
  } else {
    cart.forEach((item, index) => {
      message += `\n\n${index + 1}. Galleta ${item.size}\n  - Relleno: ${item.filling}\n  - Topping: ${item.topping}\n  - Cantidad: ${item.quantity}`;
    });
  }

  message += `\n\nTotal Pedido: ${formatPrice(total)}\n\nQuedo atento para confirmar mi compra.`;
  link.href = `https://wa.me/573053920158?text=${encodeURIComponent(message)}`;
}

// Selecciones visuales y resumen en tiempo real
initializeSelectedCards();
document.querySelectorAll("input[type='radio']").forEach((input) => {
  input.addEventListener("change", () => {
    updateSelectionCard(input);
    updatePreview();
  });
});

// Controles de cantidad
const quantityOutput = document.querySelector("#quantity");
document.querySelector("#decreaseQuantity").addEventListener("click", () => {
  quantity = Math.max(1, quantity - 1);
  quantityOutput.textContent = quantity;
  updatePreview();
});
document.querySelector("#increaseQuantity").addEventListener("click", () => {
  quantity += 1;
  quantityOutput.textContent = quantity;
  updatePreview();
});

// Agregar combinación al carrito
document.querySelector("#addCookie").addEventListener("click", () => {
  const size = getSelected("size");
  const filling = getSelected("filling");
  const topping = getSelected("topping");
  const unitPrice = prices[size];

  cart.push({
    size,
    filling,
    topping,
    quantity,
    unitPrice,
    subtotal: unitPrice * quantity
  });

  renderCart();
  resetConfigurator();

  const cartSection = document.querySelector("#cartTitle");
  cartSection.scrollIntoView({ behavior: "smooth", block: "center" });
});

// Eliminar una combinación
document.querySelector("#cartList").addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-item");
  if (!removeButton) return;
  cart.splice(Number(removeButton.dataset.index), 1);
  renderCart();
});

// Menú móvil
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#menu");
menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav__link").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

updatePreview();
renderCart();
