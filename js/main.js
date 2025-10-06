// js/main.js
// Main App - Initializes components, wires events
import { Header } from './components/header.js';
import { ProductList } from './components/product-list.js';
import { Cart } from './components/cart.js';
import { Checkout } from './components/checkout.js';

document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');

    // Create containers for each component
    const headerContainer = document.createElement('div');
    const productListContainer = document.createElement('div');
    const cartContainer = document.createElement('div');
    const checkoutContainer = document.createElement('div');

    app.appendChild(headerContainer);
    app.appendChild(productListContainer);
    app.appendChild(cartContainer);
    app.appendChild(checkoutContainer);

    // Initialize components
    const header = new Header(headerContainer);
    const productList = new ProductList(productListContainer);
    const cart = new Cart(cartContainer);
    const checkout = new Checkout(checkoutContainer, cart);

    // Initial cart update
    header.container.dispatchEvent(new CustomEvent('cartUpdated', { detail: { totalQty: cart.getTotalQty() } }));

    // Window resize for responsive
    window.addEventListener('resize', () => {
        if (header.updateMobileNav) header.updateMobileNav();
    });
});