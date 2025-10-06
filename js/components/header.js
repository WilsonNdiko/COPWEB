// js/components/header.js
// Header Component - Self-contained, renders HTML, handles events
import { products } from '../utils/products.js';

export class Header {
    constructor(container) {
        this.container = container;
        this.cartCount = 0;
        this.searchQuery = '';
        this.selectedCategory = 'all';
        this.render();
        this.attachEvents();
    }

    render() {
        // Filter products based on search and category
        const filteredProducts = products.filter(p => {
            const matchesSearch = p.title.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesCategory = this.selectedCategory === 'all' || p.category === this.selectedCategory;
            return matchesSearch && matchesCategory;
        });

        // Dispatch filtered products event globally
        document.dispatchEvent(new CustomEvent('filterProducts', { detail: { products: filteredProducts }, bubbles: true }));

        this.container.innerHTML = `
            <header class="header">
                <div class="container">
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--spacing-md) 0;">
                        <div class="logo">
                            <h1 style="color: var(--primary-color); margin: 0;">E-Shop</h1>
                        </div>
                        <nav class="nav" style="display: flex; list-style: none; gap: var(--spacing-md);">
                            <a href="#" class="nav-link btn btn-secondary">Home</a>
                            <a href="#" class="nav-link btn btn-secondary">Products</a>
                            <a href="#" class="nav-link btn btn-secondary">Cart (<span id="cart-count">${this.cartCount}</span>)</a>
                        </nav>
                        <div class="search-filter" style="display: flex; gap: var(--spacing-sm); align-items: center;">
                            <input type="text" id="search-input" placeholder="Search products..." value="${this.searchQuery}" style="max-width: 200px;">
                            <select id="category-filter" style="padding: var(--spacing-sm);">
                                <option value="all" ${this.selectedCategory === 'all' ? 'selected' : ''}>All Categories</option>
                                <option value="electronics" ${this.selectedCategory === 'electronics' ? 'selected' : ''}>Electronics</option>
                                <option value="clothing" ${this.selectedCategory === 'clothing' ? 'selected' : ''}>Clothing</option>
                                <option value="books" ${this.selectedCategory === 'books' ? 'selected' : ''}>Books</option>
                            </select>
                            <button id="cart-toggle" class="btn btn-primary" style="position: relative;">
                                Cart (<span id="cart-icon-count">${this.cartCount}</span>)
                            </button>
                        </div>
                        <!-- Mobile hamburger -->
                        <button id="mobile-toggle" class="mobile-toggle" style="display: none; background: none; border: none; font-size: 1.5rem; cursor: pointer;">☰</button>
                    </div>
                </div>
            </header>
        `;

        // Update responsive nav
        this.updateMobileNav();
    }

    attachEvents() {
        // Search and filter
        this.container.querySelector('#search-input').addEventListener('input', (e) => {
            this.searchQuery = e.target.value;
            this.render();
        });

        this.container.querySelector('#category-filter').addEventListener('change', (e) => {
            this.selectedCategory = e.target.value;
            this.render();
        });

        // Cart toggle - dispatch globally
        this.container.querySelector('#cart-toggle').addEventListener('click', (e) => {
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('toggleCart', { bubbles: true }));
        });

        // Listen for cartUpdated event globally
        document.addEventListener('cartUpdated', (e) => {
            this.cartCount = e.detail.totalQty;
            const countEls = this.container.querySelectorAll('#cart-count, #cart-icon-count');
            countEls.forEach(el => el.textContent = this.cartCount);
        });

        // Mobile toggle
        this.container.querySelector('#mobile-toggle').addEventListener('click', () => {
            const nav = this.container.querySelector('.nav');
            nav.style.display = nav.style.display === 'none' ? 'flex' : 'none';
        });
    }

    updateMobileNav() {
        const mobileToggle = this.container.querySelector('#mobile-toggle');
        const nav = this.container.querySelector('.nav');
        if (window.innerWidth <= 768) {
            mobileToggle.style.display = 'block';
            nav.style.display = 'none';
        } else {
            mobileToggle.style.display = 'none';
            nav.style.display = 'flex';
        }
    }
}