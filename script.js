// --- 1. Product Data ---
const products = [
    {
        id: 1,
        name: "Wireless Noise-Canceling Headphones",
        price: 299.99,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
        category: "Electronics"
    },
    {
        id: 2,
        name: "Minimalist Cotton T-Shirt",
        price: 25.00,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
        category: "Clothing"
    },
    {
        id: 3,
        name: "Classic Leather Sneaker",
        price: 89.99,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        category: "Shoes"
    },
    {
        id: 4,
        name: "Smart Fitness Watch",
        price: 199.50,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        category: "Watches"
    },
    {
        id: 5,
        name: "Casual Denim Jacket",
        price: 75.00,
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=600&q=80",
        category: "Clothing"
    },
    {
        id: 6,
        name: "Running Shoes Pro",
        price: 120.00,
        image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=600&q=80",
        category: "Shoes"
    }
];

// --- 2. App State ---
let cart = JSON.parse(localStorage.getItem('ecommerce_cart')) || [];

// --- 3. DOM Elements ---
const productList = document.getElementById('product-list');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const cartIcon = document.getElementById('cart-icon');
const cartSidebar = document.getElementById('cart-sidebar');
const closeCartBtn = document.getElementById('close-cart');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');

// --- 4. Initialization ---
function init() {
    renderProducts(products);
    updateCartUI();
    setupEventListeners();
}

// --- 5. Render Products ---
function renderProducts(productsToRender) {
    productList.innerHTML = '';

    if (productsToRender.length === 0) {
        productList.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #64748b;">
                <h3>No products found matching your criteria.</h3>
            </div>
        `;
        return;
    }

    productsToRender.forEach(product => {
        const isItemInCart = cart.some(item => item.id === product.id);
        const card = document.createElement('div');

        card.classList.add('product-card');
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})" ${isItemInCart ? 'disabled' : ''}>
                    ${isItemInCart ? 'Already in Cart' : 'Add to Cart'}
                </button>
            </div>
        `;
        productList.appendChild(card);
    });
}

// --- 6. Cart Operations ---
window.addToCart = function (productId) {
    const product = products.find(p => p.id === productId);
    if (product && !cart.some(item => item.id === productId)) {
        cart.push({ ...product, quantity: 1 });
        saveCart();
        updateCartUI();
        renderProducts(getFilteredProducts());
    }
};

window.removeFromCart = function (productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    renderProducts(getFilteredProducts());
};

window.changeQuantity = function (productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
};

// --- 7. Local Storage Sync ---
function saveCart() {
    localStorage.setItem('ecommerce_cart', JSON.stringify(cart));
}

// --- 8. Update Cart UI ---
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalItems;
    cartTotal.textContent = totalPrice.toFixed(2);
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        return;
    }

    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                <div class="cart-item-actions">
                    <button class="quantity-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
}

// --- 9. Search & Filter Logic ---
function getFilteredProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    return products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
}

// --- 10. Event Listeners ---
function setupEventListeners() {
    searchInput.addEventListener('input', () => {
        renderProducts(getFilteredProducts());
    });

    categoryFilter.addEventListener('change', () => {
        renderProducts(getFilteredProducts());
    });

    cartIcon.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    overlay.addEventListener('click', toggleCart);
}

function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}

// --- 11. Run App ---
document.addEventListener('DOMContentLoaded', init);
