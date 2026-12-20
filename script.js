
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. ТОВАРЫ МАГАЗИНА
  // ==========================================

  const products = [
    {
      id: 1,
      name: "Ёлка Королевская",
      category: "trees",
      categoryName: "Ёлки",
      description: "Пышная искусственная ёлка, 210 см",
      price: 28900,
      image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=700&q=85",
      badge: "ХИТ ПРОДАЖ"
    },
    {
      id: 2,
      name: "Ёлка Изумруд",
      category: "trees",
      categoryName: "Ёлки",
      description: "Премиальная ёлка, 180 см",
      price: 21900,
      image: "https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=700&q=85",
      badge: "НОВИНКА"
    },
    {
      id: 3,
      name: "Золотое сияние",
      category: "toys",
      categoryName: "Украшения",
      description: "Набор декоративных шаров, 12 шт.",
      price: 4900,
      image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=700&q=85",
      badge: "НОВИНКА"
    },
    {
      id: 4,
      name: "Хрустальная капля",
      category: "toys",
      categoryName: "Украшения",
      description: "Декоративная подвеска из стекла",
      price: 1850,
      image: "https://images.unsplash.com/photo-1545608444-f045a6db6133?auto=format&fit=crop&w=700&q=85",
      badge: ""
    },
    {
      id: 5,
      name: "Звёздный вечер",
      category: "garlands",
      categoryName: "Гирлянды",
      description: "Тёплая светодиодная гирлянда, 10 м",
      price: 3200,
      image: "https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=700&q=85",
      badge: "ПОПУЛЯРНОЕ"
    },
    {
      id: 6,
      name: "Лесная история",
      category: "decor",
      categoryName: "Декор",
      description: "Декоративная композиция для интерьера",
      price: 5600,
      image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=700&q=85",
      badge: ""
    },
    {
      id: 7,
      name: "Шампань",
      category: "toys",
      categoryName: "Украшения",
      description: "Коллекция стеклянных шаров, 8 шт.",
      price: 3900,
      image: "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=700&q=85",
      badge: ""
    },
    {
      id: 8,
      name: "Праздничный свет",
      category: "garlands",
      categoryName: "Гирлянды",
      description: "Декоративная гирлянда с огоньками",
      price: 2700,
      image: "https://images.unsplash.com/photo-1482380623189-7c9a2b4f5eab?auto=format&fit=crop&w=700&q=85",
      badge: ""
    }
  ];

  // ==========================================
  // 2. ПЕРЕМЕННЫЕ И ЭЛЕМЕНТЫ
  // ==========================================

  const productGrid = document.getElementById("productGrid");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const catalogFilters = document.getElementById("catalogFilters");
  const sortSelect = document.getElementById("sortSelect");

  const cartButton = document.getElementById("cartButton");
  const favoritesButton = document.getElementById("favoritesButton");
  const searchButton = document.getElementById("searchButton");

  const cartDrawer = document.getElementById("cartDrawer");
  const favoritesDrawer = document.getElementById("favoritesDrawer");
  const searchDrawer = document.getElementById("searchDrawer");

  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const cartItems = document.getElementById("cartItems");
  const favoriteItems = document.getElementById("favoriteItems");

  const cartCount = document.getElementById("cartCount");
  const favoriteCount = document.getElementById("favoriteCount");
  const cartTotal = document.getElementById("cartTotal");

  const toast = document.getElementById("toast");

  let activeFilter = "all";
  let searchQuery = "";
  let toastTimer;

  // ==========================================
  // 3. СОХРАНЕНИЕ ДАННЫХ
  // ==========================================

  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (error) {
      console.warn("Не удалось прочитать данные:", error);
      return fallback;
    }
  }

  let cart = loadStorage("noel_cart", []);
  let favorites = loadStorage("noel_favorites", []);

  function saveCart() {
    localStorage.setItem("noel_cart", JSON.stringify(cart));
  }

  function saveFavorites() {
    localStorage.setItem("noel_favorites", JSON.stringify(favorites));
  }

  // Проверяем, что сохранённые товары существуют в каталоге

  cart = Array.isArray(cart)
    ? cart
        .filter(item => products.some(product => product.id === item.id))
        .map(item => ({
          id: item.id,
          quantity: Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)))
        }))
    : [];

  favorites = Array.isArray(favorites)
    ? [...new Set(favorites.map(Number))]
        .filter(id => products.some(product => product.id === id))
    : [];

  saveCart();
  saveFavorites();

  // ==========================================
  // 4. ФОРМАТИРОВАНИЕ ЦЕН
  // ==========================================

  function formatPrice(price) {
    return new Intl.NumberFormat("ru-RU").format(price) + " ₽";
  }

  // ==========================================
  // 5. ПОКАЗ УВЕДОМЛЕНИЙ
  // ==========================================

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  // ==========================================
  // 6. ОТОБРАЖЕНИЕ КАТАЛОГА
  // ==========================================

  function renderProducts() {

    let filteredProducts = [...products];

    if (activeFilter !== "all") {
      filteredProducts = filteredProducts.filter(
        product => product.category === activeFilter
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();

      filteredProducts = filteredProducts.filter(product => {
        return (
          product.name.toLowerCase().includes(query) ||
          product.categoryName.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
        );
      });
    }

    const sortValue = sortSelect.value;

    if (sortValue === "price-asc") {
      filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "price-desc") {
      filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "name") {
      filteredProducts.sort((a, b) =>
        a.name.localeCompare(b.name, "ru")
      );
    }

    productGrid.innerHTML = "";

    catalogEmpty.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach(product => {

      const isFavorite = favorites.includes(product.id);

      const card = document.createElement("article");
      card.className = "product-card";

      card.innerHTML = `
        <div class="product-image">
          <img
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
          >

          ${product.badge
            ? `<span class="product-badge">${product.badge}</span>`
            : ""
          }

          <button
            class="product-favorite ${isFavorite ? "active" : ""}"
            data-favorite="${product.id}"
            aria-label="${isFavorite ? "Убрать из избранного" : "Добавить в избранное"}"
            aria-pressed="${isFavorite}"
          >
            ${isFavorite ? "♥" : "♡"}
          </button>

          <button
            class="product-add"
            data-add="${product.id}"
          >
            ДОБАВИТЬ В КОРЗИНУ
          </button>
        </div>

        <div class="product-info">
          <span class="product-category">${product.categoryName}</span>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-description">${product.description}</p>
          <div class="product-price">${formatPrice(product.price)}</div>
        </div>
      `;

      productGrid.appendChild(card);
    });

    updateFavoriteCount();
  }

  // ==========================================
  // 7. ФИЛЬТРЫ КАТАЛОГА
  // ==========================================

  catalogFilters.addEventListener("click", event => {

    const button = event.target.closest("[data-filter]");

    if (!button) return;

    activeFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderProducts();
  });

  sortSelect.addEventListener("change", renderProducts);

  // Переход к нужной категории из блока коллекций

  document.querySelectorAll(".collection-card").forEach(card => {

    card.addEventListener("click", () => {

      const category = card.dataset.category;

      if (!category) return;

      activeFilter = category;
      searchQuery = "";

      document.querySelectorAll(".filter-button").forEach(button => {
        button.classList.toggle(
          "active",
          button.dataset.filter === category
        );
      });

      renderProducts();
    });

  });

  // ==========================================
  // 8. ИЗБРАННОЕ
  // ==========================================

  function updateFavoriteCount() {
    favoriteCount.textContent = favorites.length || "";
  }

  function toggleFavorite(id) {

    if (favorites.includes(id)) {
      favorites = favorites.filter(item => item !== id);
      showToast("Товар удалён из избранного");
    } else {
      favorites.push(id);
      showToast("Товар добавлен в избранное");
    }

    saveFavorites();
    renderProducts();
    renderFavorites();
  }

  function renderFavorites() {

    favoriteItems.innerHTML = "";

    if (favorites.length === 0) {
      favoriteItems.innerHTML = `
        <div class="drawer-empty">
          Здесь пока ничего нет.<br>
          Добавляйте понравившиеся товары в избранное.
        </div>
      `;

      updateFavoriteCount();
      return;
    }

    favorites.forEach(id => {

      const product = products.find(item => item.id === id);

      if (!product) return;

      const element = document.createElement("div");
      element.className = "drawer-product";

      element.innerHTML = `
        <img src="${product.image}" alt="${product.name}">

        <div>
          <h4>${product.name}</h4>
          <p>${formatPrice(product.price)}</p>
          <small>${product.categoryName}</small>
        </div>

        <button
          class="remove-product"
          data-remove-favorite="${product.id}"
          aria-label="Удалить товар"
        >
          ×
        </button>
      `;

      favoriteItems.appendChild(element);
    });

    updateFavoriteCount();
  }

  // ==========================================
  // 9. КОРЗИНА
  // ==========================================

  function addToCart(id) {

    const existing = cart.find(item => item.id === id);

    if (existing) {
      if (existing.quantity >= 99) {
        showToast("Достигнуто максимальное количество товара");
        return;
      }

      existing.quantity++;
    } else {
      cart.push({
        id,
        quantity: 1
      });
    }

    saveCart();
    renderCart();

    const product = products.find(item => item.id === id);

    showToast(`${product.name} добавлен в корзину`);
  }

  function changeQuantity(id, amount) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
      cart = cart.filter(product => product.id !== id);
    }

    if (item.quantity > 99) {
      item.quantity = 99;
    }

    saveCart();
    renderCart();
  }

  function removeFromCart(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();
    renderCart();

    showToast("Товар удалён из корзины");
  }

  function renderCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {

      const product = products.find(p => p.id === item.id);

      if (!product) return;

      const itemTotal = product.price * item.quantity;

      total += itemTotal;
      count += item.quantity;

      const element = document.createElement("div");

      element.className = "drawer-product";

      element.innerHTML = `
        <img src="${product.image}" alt="${product.name}">

        <div>
          <h4>${product.name}</h4>
          <p>${formatPrice(itemTotal)}</p>

          <div class="quantity-control">
            <button
              data-quantity="${product.id}"
              data-amount="-1"
              aria-label="Уменьшить количество"
            >−</button>

            <span>${item.quantity}</span>

            <button
              data-quantity="${product.id}"
              data-amount="1"
              aria-label="Увеличить количество"
            >+</button>
          </div>
        </div>

        <button
          class="remove-product"
          data-remove-cart="${product.id}"
          aria-label="Удалить товар"
        >
          ×
        </button>
      `;

      cartItems.appendChild(element);
    });

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="drawer-empty">
          Ваша корзина пока пуста.<br>
          Самое время выбрать что-нибудь особенное.
        </div>
      `;
    }

    cartCount.textContent = count || "";
    cartTotal.textContent = formatPrice(total);
  }

  // ==========================================
  // 10. ОБЩИЕ СОБЫТИЯ КАТАЛОГА И ПАНЕЛЕЙ
  // ==========================================

  productGrid.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");
    const favoriteButton = event.target.closest("[data-favorite]");

    if (addButton) {
      addToCart(Number(addButton.dataset.add));
    }

    if (favoriteButton) {
      toggleFavorite(Number(favoriteButton.dataset.favorite));
    }
  });

  cartItems.addEventListener("click", event => {

    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove-cart]");

    if (quantityButton) {
      changeQuantity(
        Number(quantityButton.dataset.quantity),
        Number(quantityButton.dataset.amount)
      );
    }

    if (removeButton) {
      removeFromCart(Number(removeButton.dataset.removeCart));
    }
  });

  favoriteItems.addEventListener("click", event => {

    const button = event.target.closest("[data-remove-favorite]");

    if (!button) return;

    toggleFavorite(Number(button.dataset.removeFavorite));
  });

  // ==========================================
  // 11. УПРАВЛЕНИЕ БОКОВЫМИ ПАНЕЛЯМИ
  // ==========================================

  const drawers = [
    cartDrawer,
    favoritesDrawer,
    searchDrawer
  ];

  function openDrawer(drawer) {

    drawers.forEach(item => item.classList.remove("active"));

    drawer.classList.add("active");
    drawerBackdrop.classList.add("active");

    document.body.classList.add("drawer-open");
  }

  function closeDrawers() {

    drawers.forEach(item => item.classList.remove("active"));

    drawerBackdrop.classList.remove("active");

    document.body.classList.remove("drawer-open");
  }

  cartButton.addEventListener("click", () => {
    renderCart();
    openDrawer(cartDrawer);
  });

  favoritesButton.addEventListener("click", () => {
    renderFavorites();
    openDrawer(favoritesDrawer);
  });

  searchButton.addEventListener("click", () => {
    openDrawer(searchDrawer);
    document.getElementById("searchInput").focus();
  });

  drawerBackdrop.addEventListener("click", closeDrawers);

  document.querySelectorAll(".drawer-close").forEach(button => {
    button.addEventListener("click", closeDrawers);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeDrawers();
    }
  });

  // ==========================================
  // 12. ПОИСК
  // ==========================================

  const searchInput = document.getElementById("searchInput");

  searchInput.addEventListener("input", event => {

    searchQuery = event.target.value;

    activeFilter = "all";

    document.querySelectorAll(".filter-button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.filter === "all"
      );
    });

    renderProducts();
  });

  // ==========================================
  // 13. МОБИЛЬНОЕ МЕНЮ
  // ==========================================

  const mobileMenuButton = document.getElementById("mobileMenuButton");
  const navigation = document.getElementById("navigation");

  mobileMenuButton.addEventListener("click", () => {

    mobileMenuButton.classList.toggle("active");
    navigation.classList.toggle("active");

    const isOpen = navigation.classList.contains("active");

    mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    mobileMenuButton.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню" : "Открыть меню"
    );
  });

  navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navigation.classList.remove("active");
      mobileMenuButton.classList.remove("active");
      mobileMenuButton.setAttribute("aria-expanded", "false");

    });

  });

  // ==========================================
  // 14. ПРОКРУТКА ШАПКИ
  // ==========================================

  const header = document.getElementById("header");

  function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 40);
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();

  // ==========================================
  // 15. АНИМАЦИЯ ПОЯВЛЕНИЯ БЛОКОВ
  // ==========================================

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            revealObserver.unobserve(entry.target);
          }

        });

      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("visible");
    });

  }

  // ==========================================
  // 16. ПАДАЮЩИЕ СНЕЖИНКИ
  // ==========================================

  const snowContainer = document.getElementById("snowContainer");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let snowTimer;

  function createSnowflake() {

    if (prefersReducedMotion || document.hidden) return;

    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";
    snowflake.textContent = Math.random() > 0.5 ? "❄" : "•";

    const size = Math.random() * 10 + 5;
    const duration = Math.random() * 8 + 8;
    const left = Math.random() * 100;

    snowflake.style.left = `${left}%`;
    snowflake.style.fontSize = `${size}px`;
    snowflake.style.animationDuration = `${duration}s`;
    snowflake.style.opacity = Math.random() * 0.5 + 0.2;

    snowContainer.appendChild(snowflake);

    setTimeout(() => {
      snowflake.remove();
    }, duration * 1000);
  }

  function startSnow() {
    if (prefersReducedMotion || snowTimer) return;

    snowTimer = setInterval(createSnowflake, 420);
  }

  function stopSnow() {
    clearInterval(snowTimer);
    snowTimer = null;
  }

  if (!prefersReducedMotion) {

    startSnow();

    document.addEventListener("visibilitychange", () => {

      if (document.hidden) {
        stopSnow();
      } else {
        startSnow();
      }

    });

  }

  // ==========================================
  // 17. ФОРМА ПОДПИСКИ
  // ==========================================

  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterEmail = document.getElementById("newsletterEmail");
  const newsletterMessage = document.getElementById("newsletterMessage");

  newsletterForm.addEventListener("submit", event => {

    event.preventDefault();

    const email = newsletterEmail.value.trim();

    if (!email || !newsletterEmail.checkValidity()) {
      newsletterMessage.textContent = "Введите корректный адрес электронной почты.";
      return;
    }

    // Пока сохраняем подписку только в браузере.
    // Для реальной рассылки понадобится сервер или сервис рассылок.

    const subscriptions = loadStorage("noel_subscriptions", []);

    if (subscriptions.includes(email)) {
      newsletterMessage.textContent = "Этот адрес уже подписан на новости.";
      return;
    }

    subscriptions.push(email);

    localStorage.setItem(
      "noel_subscriptions",
      JSON.stringify(subscriptions)
    );

    newsletterMessage.textContent = "Спасибо! Ваш адрес добавлен в демонстрационный список.";

    newsletterForm.reset();

  });

  // ==========================================
  // 18. ДЕМОНСТРАЦИЯ ОФОРМЛЕНИЯ ЗАКАЗА
  // ==========================================

  document.getElementById("checkoutButton").addEventListener("click", () => {

    if (cart.length === 0) {
      showToast("Сначала добавьте товары в корзину");
      return;
    }

    showToast("Оформление заказов будет подключено на следующем этапе.");

  });

  // ==========================================
  // 19. ПЕРВОНАЧАЛЬНЫЙ ЗАПУСК
  // ==========================================

  renderProducts();
  renderCart();
  renderFavorites();

});
