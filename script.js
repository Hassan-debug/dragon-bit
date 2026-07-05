// ================================
// Dragon Bite - script.js
// ================================

// ================================
// Back To Top Button
// ================================

const topBtn = document.getElementById("topBtn");

if (topBtn) {
    window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
            topBtn.style.display = "block";
        } else {
            topBtn.style.display = "none";
        }
    });

    topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// ================================
// Smooth Scrolling (nav links)
// ================================

document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");

        if (targetId.startsWith("#")) {
            e.preventDefault();
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
            }
        }
    });
});

// ================================
// CART DATA (with quantity support)
// ================================

let cart = [];

const cartItems = document.getElementById("cartItems");
const cartBadge = document.getElementById("cart-badge");
const cartTotal = document.getElementById("cartTotal");

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name && item.price === price);

    if (existing) {
        existing.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }

    updateCart();
    if (cartSidebar) cartSidebar.classList.add("active");
}

function updateCart() {
    if (!cartItems) return;

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        count += item.qty;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Rs.${item.price} x ${item.qty} = Rs.${item.price * item.qty}</p>
                </div>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="decreaseQty(${index})">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="increaseQty(${index})">+</button>
                    <button class="remove-btn" onclick="removeItem(${index})">&times;</button>
                </div>
            </div>
        `;
    });

    if (cart.length === 0) {
        cartItems.innerHTML = "<p class='empty-cart'>Your cart is empty.</p>";
    }

    if (cartBadge) cartBadge.innerText = count;
    if (cartTotal) cartTotal.innerText = "Rs." + total;
}

function increaseQty(index) {
    cart[index].qty++;
    updateCart();
}

function decreaseQty(index) {
    cart[index].qty--;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

document.querySelectorAll(".add-cart").forEach(button => {
    button.addEventListener("click", function () {
        addToCart(this.dataset.name, Number(this.dataset.price));
    });
});

// ================================
// Cart Sidebar Open/Close
// ================================

const cartIcon = document.getElementById("cart-icon-trigger");
const cartSidebar = document.getElementById("cartSidebar");
const closeCart = document.getElementById("closeCart");

if (cartIcon) {
    cartIcon.addEventListener("click", function () {
        cartSidebar.classList.add("active");
    });
}

if (closeCart) {
    closeCart.addEventListener("click", function () {
        cartSidebar.classList.remove("active");
    });
}

// ================================
// Confirm Order -> saves order + goes to Location page
// ================================

const confirmBtn = document.getElementById("confirmOrder");

if (confirmBtn) {
    confirmBtn.addEventListener("click", function () {
        if (cart.length === 0) {
            alert("Your cart is empty. Please add items first.");
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        saveOrder(cart, total);

        cart = [];
        updateCart();

        window.location.href = "location.html";
    });
}

// ================================
// Orders Storage (localStorage)
// ================================

function saveOrder(items, total) {
    const orders = JSON.parse(localStorage.getItem("dragonBiteOrders") || "[]");

    const newOrder = {
        id: "DB" + Math.floor(1000 + Math.random() * 9000),
        items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
        total: total,
        status: "Preparing",
        timestamp: Date.now(),
        date: new Date().toLocaleString("en-GB", {
            day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
        })
    };

    orders.unshift(newOrder);
    localStorage.setItem("dragonBiteOrders", JSON.stringify(orders));
}

function reorderOrder(order) {
    order.items.forEach(item => {
        const existing = cart.find(c => c.name === item.name && c.price === item.price);
        if (existing) {
            existing.qty += item.qty;
        } else {
            cart.push({ name: item.name, price: item.price, qty: item.qty });
        }
    });

    updateCart();
    if (cartSidebar) cartSidebar.classList.add("active");
}

// ================================
// Save Delivery Address (attaches to latest order)
// ================================

function saveDeliveryAddress(address, lat, lng) {
    const orders = JSON.parse(localStorage.getItem("dragonBiteOrders") || "[]");

    if (orders.length === 0) {
        alert("No recent order found. Please place an order first.");
        return false;
    }

    orders[0].address = address;
    orders[0].lat = lat;
    orders[0].lng = lng;

    localStorage.setItem("dragonBiteOrders", JSON.stringify(orders));
    return true;
}

// ================================
// Render My Orders (myorders.html only)
// ================================

function renderOrders() {
    const ordersList = document.getElementById("ordersList");
    if (!ordersList) return;

    const orders = JSON.parse(localStorage.getItem("dragonBiteOrders") || "[]");

    if (orders.length === 0) {
        ordersList.innerHTML = `
            <p class="no-orders-note">
                You haven't placed any orders yet.
                <a href="menu.html" style="color:#ff6600; font-weight:600;">Browse the menu</a> to get started.
            </p>
        `;
        return;
    }

    ordersList.innerHTML = "";

    orders.forEach(function (order) {
        const itemsSummary = order.items.map(i => `${i.qty} x ${i.name}`).join(", ");

        const itemsDetail = order.items.map(i => `
            <div class="order-detail-row">
                <span>${i.name} (x${i.qty})</span>
                <span>Rs. ${i.price * i.qty}</span>
            </div>
        `).join("");

        const statusClass = order.status === "Delivered" ? "status-delivered"
            : order.status === "Cancelled" ? "status-cancelled"
            : "status-preparing";

        const card = document.createElement("div");
        card.className = "order-card";

        card.innerHTML = `
            <div class="order-top">
                <h3>Order #${order.id}</h3>
                <span class="order-status ${statusClass}">${order.status}</span>
            </div>
            <div class="order-items">${itemsSummary}</div>
            ${order.address ? `<div class="order-address"><i class="fas fa-map-marker-alt"></i> ${order.address}</div>` : ""}
            <div class="order-bottom">
                <span>Placed on: ${order.date}</span>
                <span class="order-total">Rs. ${order.total}</span>
            </div>
            <div class="order-detail">${itemsDetail}</div>
            <div style="margin-top:15px; text-align:right;">
                <button class="reorder-btn">Reorder</button>
            </div>
        `;

        card.addEventListener("click", function () {
            card.classList.toggle("expanded");
        });

        card.querySelector(".reorder-btn").addEventListener("click", function (e) {
            e.stopPropagation();
            reorderOrder(order);
            alert("Items added to your cart!");
        });

        ordersList.appendChild(card);
    });
}

renderOrders();

// ================================
// Order Tracking (trackorder.html only)
// ================================

const TRACK_STAGES = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];

function getTrackStage(order) {
    if (order.status === "Cancelled") return -1;

    const elapsedMin = (Date.now() - (order.timestamp || Date.now())) / 60000;

    if (elapsedMin < 1) return 0;
    if (elapsedMin < 3) return 1;
    if (elapsedMin < 6) return 2;
    return 3;
}

function buildTrackerHTML(order) {
    const stage = getTrackStage(order);

    if (stage === -1) {
        return `<p class="track-cancelled">This order was cancelled.</p>`;
    }

    return `
        <div class="tracker">
            ${TRACK_STAGES.map(function (label, index) {
                const state = index < stage ? "done" : index === stage ? "active" : "";
                return `
                    <div class="track-step ${state}">
                        <div class="track-dot">${index < stage ? "&check;" : index + 1}</div>
                        <p>${label}</p>
                    </div>
                `;
            }).join("<div class='track-line'></div>")}
        </div>
    `;
}

function renderTrackCard(order) {
    const itemsSummary = order.items.map(i => `${i.qty} x ${i.name}`).join(", ");

    const card = document.createElement("div");
    card.className = "order-card";

    card.innerHTML = `
        <div class="order-top">
            <h3>Order #${order.id}</h3>
            <span class="order-status status-${(order.status || "").toLowerCase()}">${order.status}</span>
        </div>
        <div class="order-items">${itemsSummary}</div>
        ${order.address ? `<div class="order-address"><i class="fas fa-map-marker-alt"></i> ${order.address}</div>` : ""}
        <div class="order-bottom">
            <span>Placed on: ${order.date}</span>
            <span class="order-total">Rs. ${order.total}</span>
        </div>
        ${buildTrackerHTML(order)}
    `;

    return card;
}

function renderTracking(filterId) {
    const container = document.getElementById("trackList");
    if (!container) return;

    const orders = JSON.parse(localStorage.getItem("dragonBiteOrders") || "[]");

    let list = orders;

    if (filterId) {
        list = orders.filter(o => o.id.toLowerCase() === filterId.toLowerCase());
    }

    container.innerHTML = "";

    if (list.length === 0) {
        container.innerHTML = `
            <p class="no-orders-note">
                ${filterId ? "No order found with that ID." : "You have no orders to track yet."}
                <a href="menu.html" style="color:#ff6600; font-weight:600;">Order something</a>
            </p>
        `;
        return;
    }

    list.forEach(function (order) {
        container.appendChild(renderTrackCard(order));
    });
}

const trackSearchBtn = document.getElementById("trackSearchBtn");
const trackSearchInput = document.getElementById("trackSearchInput");

if (trackSearchBtn && trackSearchInput) {
    trackSearchBtn.addEventListener("click", function () {
        renderTracking(trackSearchInput.value.trim());
    });

    trackSearchInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            renderTracking(trackSearchInput.value.trim());
        }
    });
}

renderTracking();

if (document.getElementById("trackList")) {
    setInterval(function () {
        renderTracking(trackSearchInput ? trackSearchInput.value.trim() : "");
    }, 15000);
}

// ================================
// Pizza / Size Price Update
// (also updates the Add to Cart button price)
// ================================

document.querySelectorAll(".size-select").forEach(select => {
    select.addEventListener("change", function () {
        const price = this.options[this.selectedIndex].getAttribute("data-price");
        const card = this.closest(".food-card");

        if (card) {
            const priceDisplay = card.querySelector(".price-display");
            const addBtn = card.querySelector(".add-cart");

            if (priceDisplay) priceDisplay.textContent = "Rs. " + price;
            if (addBtn) addBtn.dataset.price = price;
        }
    });
});

// ================================
// Newsletter
// ================================

const newsletterBtn = document.querySelector(".newsletter button");

if (newsletterBtn) {
    newsletterBtn.addEventListener("click", function () {
        const emailInput = document.querySelector(".newsletter input");
        const email = emailInput.value;

        if (email === "") {
            alert("Please Enter Your Email");
        } else if (!email.includes("@")) {
            alert("Enter a Valid Email");
        } else {
            alert("Thank You For Subscribing!");
            emailInput.value = "";
        }
    });
}

// ================================
// Hero / Offer Buttons
// ================================

const orderBtn = document.querySelector(".hero button");

if (orderBtn) {
    orderBtn.addEventListener("click", function () {
        window.location.href = "menu.html";
    });
}

const offerBtn = document.querySelector(".offer button");

if (offerBtn) {
    offerBtn.addEventListener("click", function () {
        window.location.href = "deals.html";
    });
}

// ================================
// Active Navigation Highlight
// ================================

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll("nav ul li a");

window.addEventListener("scroll", function () {
    let current = "";

    sections.forEach(function (section) {
        const sectionTop = section.offsetTop - 120;
        if (window.pageYOffset >= sectionTop) {
            current = section.getAttribute("id");
        }
    });

    navLinks.forEach(function (link) {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + current) {
            link.classList.add("active");
        }
    });
});

// ================================
// Universal Search (Header + Page Search)
// ================================

const searchLinks = {
    "menu": "menu.html",
    "burger": "menu.html#burger",
    "burgers": "menu.html#burger",
    "pizza": "menu.html#pizza",
    "fries": "menu.html#fries",
    "dragon fries": "menu.html#fries",
    "wings": "menu.html#wings",
    "hot wings": "menu.html#wings",
    "chicken wings": "menu.html#wings",
    "wrap": "menu.html#wrap",
    "wraps": "menu.html#wrap",
    "sandwich": "menu.html#wrap",
    "sandwiches": "menu.html#wrap",
    "pasta": "menu.html#pasta",
    "drink": "menu.html#drinks",
    "drinks": "menu.html#drinks",
    "dip": "menu.html#fries",
    "dip sauce": "menu.html#fries",
    "deal": "deals.html",
    "deals": "deals.html",
    "offer": "deals.html",
    "offers": "deals.html",
    "location": "location.html",
    "map": "location.html",
    "order": "myorders.html",
    "orders": "myorders.html",
    "my order": "myorders.html",
    "my orders": "myorders.html",
    "track": "trackorder.html",
    "track order": "trackorder.html",
    "home": "index.html"
};

function performSearch(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const value = input.value.toLowerCase().trim();

    if (value === "") {
        alert("Please enter something to search.");
        return;
    }

    if (searchLinks[value]) {
        window.location.href = searchLinks[value];
    } else {
        alert("Sorry! No matching result found.");
    }
}

function bindSearch(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);

    if (!input || !btn) return;

    btn.addEventListener("click", function () {
        performSearch(inputId);
    });

    input.addEventListener("keypress", function (e) {
        if (e.key === "Enter") performSearch(inputId);
    });
}

bindSearch("headerSearch", "searchBtn");
bindSearch("foodSearch", "foodSearchBtn");

// ================================
// Menu Page Search (in-page scroll)
// ================================

const menuSearch = document.getElementById("menuSearch");
const menuSearchBtn = document.getElementById("menuSearchBtn");

if (menuSearch && menuSearchBtn) {
    function menuSearchFunction() {
        const value = menuSearch.value.toLowerCase().trim();
        const link = searchLinks[value] ? searchLinks[value].replace("menu.html", "") : null;

        if (!link) {
            alert("No matching result found.");
            return;
        }

        if (link.startsWith("#")) {
            const target = document.querySelector(link);
            if (target) target.scrollIntoView({ behavior: "smooth" });
        } else {
            window.location.href = link || "menu.html";
        }
    }

    menuSearchBtn.addEventListener("click", menuSearchFunction);

    menuSearch.addEventListener("keypress", function (e) {
        if (e.key === "Enter") menuSearchFunction();
    });
}

// ================================
// Welcome Message
// ================================

window.addEventListener("load", function () {
    console.log("Welcome to Dragon Bite!");
});