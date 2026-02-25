// Mock Data
const INITIAL_PRODUCTS = [
    { id: 1, name: 'Espresso', price: 3.50, category: 'beverages', stock: 50, icon: '☕' },
    { id: 2, name: 'Latte', price: 4.50, category: 'beverages', stock: 40, icon: '🥛' },
    { id: 3, name: 'Cappuccino', price: 4.25, category: 'beverages', stock: 35, icon: '🥐' },
    { id: 4, name: 'Green Tea', price: 3.00, category: 'beverages', stock: 60, icon: '🍵' },
    { id: 5, name: 'Chocolate Muffin', price: 3.75, category: 'desserts', stock: 20, icon: '🧁' },
    { id: 6, name: 'Caramel Macchiato', price: 5.25, category: 'beverages', stock: 25, icon: '🍯' },
    { id: 7, name: 'Blueberry Scone', price: 3.25, category: 'snacks', stock: 15, icon: '🥯' },
    { id: 8, name: 'Club Sandwich', price: 8.50, category: 'meals', stock: 12, icon: '🥪' },
    { id: 9, name: 'Caesar Salad', price: 7.95, category: 'meals', stock: 10, icon: '🥗' },
    { id: 10, name: 'Cheese Cake', price: 5.50, category: 'desserts', stock: 8, icon: '🍰' },
    { id: 11, name: 'Smoothie', price: 6.00, category: 'beverages', stock: 22, icon: '🥤' },
    { id: 12, name: 'Croissant', price: 2.75, category: 'snacks', stock: 30, icon: '🥐' },
];

// App State
let products = JSON.parse(localStorage.getItem('aura_products')) || INITIAL_PRODUCTS;
let cart = [];
let transactions = JSON.parse(localStorage.getItem('aura_transactions')) || [];
let currentCategory = 'all';
let searchQuery = '';

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const cartItemsContainer = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax');
const totalEl = document.getElementById('total');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const modalTotal = document.getElementById('modal-total');
const amountReceivedInput = document.getElementById('amount-received');
const changeAmountEl = document.getElementById('change-amount');
const confirmPaymentBtn = document.getElementById('confirm-payment');
const closeModalBtn = document.querySelector('.close-modal');
const currentTimeEl = document.getElementById('current-time');
const searchInput = document.getElementById('product-search');
const categoryBtns = document.querySelectorAll('.category-btn');
const navItems = document.querySelectorAll('.nav-item');
const viewSections = document.querySelectorAll('.view-section');

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function updateTime() {
    const now = new Date();
    currentTimeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// core Logic
function renderProducts() {
    productsGrid.innerHTML = '';

    const filteredProducts = products.filter(p => {
        const matchesCategory = currentCategory === 'all' || p.category === currentCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `<div class="empty-results">No products found</div>`;
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">${product.icon}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</p>
            </div>
            <div class="product-footer">
                <span class="price">${formatCurrency(product.price)}</span>
                <span class="stock-tag">${product.stock} in stock</span>
            </div>
        `;
        card.onclick = () => addToCart(product);
        productsGrid.appendChild(card);
    });
}

function addToCart(product) {
    if (product.stock <= 0) {
        alert('Product out of stock!');
        return;
    }

    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert('Cannot add more than available stock!');
        }
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        const product = products.find(p => p.id === productId);
        const newQty = item.quantity + delta;

        if (newQty > 0 && newQty <= product.stock) {
            item.quantity = newQty;
        } else if (newQty === 0) {
            removeFromCart(productId);
        }
        updateCartUI();
    }
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-msg">
                <i data-lucide="shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        lucide.createIcons();
        subtotalEl.textContent = '$0.00';
        taxEl.textContent = '$0.00';
        totalEl.textContent = '$0.00';
        return;
    }

    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="item-details">
                <span class="item-name">${item.name}</span>
                <span class="item-price">${formatCurrency(item.price)} x ${item.quantity}</span>
            </div>
            <div class="item-controls">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    subtotalEl.textContent = formatCurrency(subtotal);
    taxEl.textContent = formatCurrency(tax);
    totalEl.textContent = formatCurrency(total);
}

function renderInventory() {
    const tableBody = document.getElementById('inventory-table-body');
    tableBody.innerHTML = '';

    products.forEach(product => {
        const row = document.createElement('tr');
        const stockClass = product.stock < 10 ? 'stock-low' : 'stock-ok';

        row.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span>${product.icon}</span>
                    <span>${product.name}</span>
                </div>
            </td>
            <td>${product.category}</td>
            <td>${formatCurrency(product.price)}</td>
            <td><span class="stock-indicator ${stockClass}">${product.stock}</span></td>
            <td>
                <div class="action-btns">
                    <button class="action-btn" onclick="editProduct(${product.id})"><i data-lucide="edit-3"></i></button>
                    <button class="action-btn delete" onclick="deleteProduct(${product.id})"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    lucide.createIcons();
}

function renderHistory() {
    const tableBody = document.getElementById('history-table-body');
    tableBody.innerHTML = '';

    transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(tx => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${tx.id.toString().slice(-6)}</td>
            <td>${new Date(tx.date).toLocaleString()}</td>
            <td style="text-transform: capitalize;">${tx.paymentMethod}</td>
            <td style="font-weight: 600; color: var(--accent);">${formatCurrency(tx.total)}</td>
            <td>
                <button class="action-btn view" onclick="viewReceipt(${tx.id})"><i data-lucide="eye"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });
    lucide.createIcons();
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('aura_products', JSON.stringify(products));
        renderInventory();
        renderProducts();
    }
}

function switchView(viewName) {
    navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.view === viewName);
    });
    viewSections.forEach(section => {
        section.classList.toggle('active', section.id === `${viewName}-view`);
    });

    if (viewName === 'inventory') renderInventory();
    if (viewName === 'history') renderHistory();
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
});

categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        renderProducts();
    });
});

const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const sidebar = document.querySelector('.sidebar');

mobileMenuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-active');
});

// Close sidebar on navigation (mobile)
navItems.forEach(item => {
    item.addEventListener('click', () => {
        sidebar.classList.remove('mobile-active');
        switchView(item.dataset.view);
    });
});

clearCartBtn.addEventListener('click', () => {
    cart = [];
    updateCartUI();
});

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    modalTotal.textContent = totalEl.textContent;
    checkoutModal.classList.add('active');
    amountReceivedInput.focus();
});

closeModalBtn.addEventListener('click', () => {
    checkoutModal.classList.remove('active');
});

amountReceivedInput.addEventListener('input', (e) => {
    const total = parseFloat(totalEl.textContent.replace(/[^0-9.-]+/g, ""));
    const received = parseFloat(e.target.value) || 0;
    const change = received - total;
    changeAmountEl.textContent = formatCurrency(Math.max(0, change));
});

confirmPaymentBtn.addEventListener('click', () => {
    const total = parseFloat(totalEl.textContent.replace(/[^0-9.-]+/g, ""));
    const received = parseFloat(amountReceivedInput.value) || 0;

    if (received < total) {
        alert('Insufficient amount received!');
        return;
    }

    // Process Transaction
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: total,
        paymentMethod: document.querySelector('.method-btn.active').dataset.method
    };

    transactions.push(transaction);
    localStorage.setItem('aura_transactions', JSON.stringify(transactions));

    // Update Stock
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) product.stock -= item.quantity;
    });
    localStorage.setItem('aura_products', JSON.stringify(products));

    // Reset
    cart = [];
    updateCartUI();
    renderProducts();
    checkoutModal.classList.remove('active');
    amountReceivedInput.value = '';
    alert('Transaction Successful!');
});

// Modal Payment Method Toggle
document.querySelectorAll('.method-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Init
setInterval(updateTime, 1000);
updateTime();
renderProducts();
updateCartUI();
