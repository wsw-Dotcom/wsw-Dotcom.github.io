(function () {
  "use strict";

  var storageKey = "crave-and-go-cart";

  function readCart() {
    try {
      var value = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (error) {
      console.error("Could not read the saved cart.", error);
      return {};
    }
  }

  function saveCart(cart) {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  }

  function cartSummary(cart) {
    var count = 0;
    var subtotal = 0;
    Object.keys(cart).forEach(function (name) {
      var item = cart[name];
      if (item && Number.isFinite(item.price) && Number.isFinite(item.quantity) && item.quantity > 0) {
        count += item.quantity;
        subtotal += item.price * item.quantity;
      }
    });
    return { count: count, subtotal: subtotal };
  }

  function updateHeader() {
    var summary = cartSummary(readCart());
    document.querySelectorAll("[data-cart-count]").forEach(function (element) {
      element.textContent = String(summary.count);
    });
    document.querySelectorAll("[data-cart-total]").forEach(function (element) {
      element.textContent = "¥" + summary.subtotal.toFixed(2);
    });
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () { toast.classList.remove("show"); }, 2100);
  }

  function initHome() {
    var input = document.getElementById("restaurantSearch");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".restaurant-card"));
    var empty = document.getElementById("emptyMessage");
    if (!input) return;
    input.addEventListener("input", function () {
      var query = input.value.trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var matches = card.dataset.search.indexOf(query) !== -1;
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      empty.hidden = visible > 0;
    });
  }

  function initMenu() {
    document.querySelectorAll(".add-button").forEach(function (button) {
      button.addEventListener("click", function () {
        var cart = readCart();
        var name = button.dataset.name;
        var price = Number(button.dataset.price);
        if (!name || !Number.isFinite(price)) return;
        if (!cart[name]) cart[name] = { price: price, quantity: 0 };
        cart[name].quantity += 1;
        saveCart(cart);
        updateHeader();
        showToast(name + " added to your cart");
      });
    });
  }

  function renderCart() {
    var list = document.getElementById("cartItems");
    if (!list) return;
    var cart = readCart();
    var names = Object.keys(cart).filter(function (name) {
      return cart[name] && cart[name].quantity > 0;
    });
    var empty = document.getElementById("emptyCart");
    var summary = cartSummary(cart);
    var fee = summary.count ? 2 : 0;
    list.innerHTML = "";
    empty.hidden = names.length > 0;
    names.forEach(function (name) {
      var item = cart[name];
      var row = document.createElement("div");
      row.className = "cart-row";
      var icon = document.createElement("span");
      icon.className = "cart-food-icon";
      icon.textContent = "🍜";
      var info = document.createElement("div");
      info.className = "cart-food-info";
      var title = document.createElement("strong");
      title.textContent = name;
      var unit = document.createElement("span");
      unit.textContent = "¥" + item.price.toFixed(2) + " each";
      info.appendChild(title);
      info.appendChild(unit);
      var controls = document.createElement("div");
      controls.className = "quantity-control";
      var minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "Remove one " + name);
      var quantity = document.createElement("span");
      quantity.textContent = String(item.quantity);
      var plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Add one " + name);
      controls.appendChild(minus);
      controls.appendChild(quantity);
      controls.appendChild(plus);
      var price = document.createElement("strong");
      price.className = "line-price";
      price.textContent = "¥" + (item.price * item.quantity).toFixed(2);
      row.appendChild(icon);
      row.appendChild(info);
      row.appendChild(controls);
      row.appendChild(price);
      list.appendChild(row);

      minus.addEventListener("click", function () {
        item.quantity -= 1;
        if (item.quantity <= 0) delete cart[name];
        saveCart(cart);
        updateHeader();
        renderCart();
      });
      plus.addEventListener("click", function () {
        item.quantity += 1;
        saveCart(cart);
        updateHeader();
        renderCart();
      });
    });
    document.getElementById("subtotal").textContent = "¥" + summary.subtotal.toFixed(2);
    document.getElementById("deliveryFee").textContent = "¥" + fee.toFixed(2);
    document.getElementById("grandTotal").textContent = "¥" + (summary.subtotal + fee).toFixed(2);
    var orderButton = document.getElementById("placeOrder");
    orderButton.disabled = summary.count === 0;
    orderButton.textContent = "Place order · ¥" + (summary.subtotal + fee).toFixed(2);
  }

  function initCheckout() {
    if (!document.getElementById("cartItems")) return;
    renderCart();
    document.getElementById("orderForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      if (!form.reportValidity()) return;
      var summary = cartSummary(readCart());
      if (!summary.count) return;
      localStorage.removeItem(storageKey);
      updateHeader();
      renderCart();
      form.reset();
      document.getElementById("address").value = "88 Starlight Avenue, Hangzhou";
      showToast("Order placed! Your food is on its way 🍱");
    });
  }

  updateHeader();
  initHome();
  initMenu();
  initCheckout();
}());
