// js/components/product-list.js
// Product List Component - Renders product cards, listens for filter events
import { products } from '../utils/products.js';

export class ProductList {
    constructor(container) {
        this.container = container;
        this.filteredProducts = products;
        this.render();
        this.attachEvents();
        // Listen for filterProducts event (now on document)
        document.addEventListener('filterProducts', (e) => {
            this.filteredProducts = e.detail.products;
            this.render();
        });
    }

    render() {
        const productHTML = this.filteredProducts.map(product => `
            <div class="card" style="background: white; border: 1px solid var(--border-color); border-radius: var(--border-radius); padding: var(--spacing-md); box-shadow: var(--shadow);">
                <img src="${product.image}" alt="${product.title}" loading="lazy" style="width: 100%; height: 200px; object-fit: cover; border-radius: var(--border-radius);">
                <h3 style="margin: var(--spacing-sm) 0;">${product.title}</h3>
                <div class="price-section" style="margin: var(--spacing-sm) 0;">
                    ${product.discount > 0 ? `<span class="original-price">$${product.price.toFixed(2)}</span>` : ''}
                    <span class="price">$${(product.price * (1 - product.discount / 100)).toFixed(2)}</span>
                    ${product.discount > 0 ? `<span class="discount">${product.discount}% off</span>` : ''}
                </div>
                <button class="add-to-cart btn btn-primary" data-id="${product.id}" data-price="${product.price}" data-discount="${product.discount}" data-title="${product.title}" data-image="${product.image}" style="width: 100%; margin-top: var(--spacing-sm);">
                    Add to Cart
                </button>
            </div>
        `).join('');

        this.container.innerHTML = `
            <section class="product-list" style="padding: var(--spacing-xl) 0;">
                <div class="container">
                    <h2 style="margin-bottom: var(--spacing-lg);">Featured Products</h2>
                    <div class="grid">
                        ${productHTML}
                    </div>
                </section>
            `;
    }

    attachEvents() {
        // Delegate add to cart
        this.container.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart')) {
                const product = {
                    id: parseInt(e.target.dataset.id),
                    title: e.target.dataset.title,
                    price: parseFloat(e.target.dataset.price),
                    discount: parseInt(e.target.dataset.discount),
                    image: e.target.dataset.image,
                    qty: 1
                };
                // Dispatch globally on document
                document.dispatchEvent(new CustomEvent('addToCart', { detail: product, bubbles: true }));
            }
        });
    }
}