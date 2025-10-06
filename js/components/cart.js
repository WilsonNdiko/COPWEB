// js/components/cart.js
// Cart Component - Manages cart state, localStorage, discounts, real-time updates
export class Cart {
    constructor(container) {
        this.container = container;
        this.cartItems = JSON.parse(localStorage.getItem('cart')) || [];
        this.coupon = '';
        this.render();
        this.attachEvents();
        // Listen for addToCart and toggleCart (now on document)
        document.addEventListener('addToCart', (e) => this.addItem(e.detail));
        document.addEventListener('toggleCart', () => this.toggleVisibility());
    }

    addItem(product) {
        const existing = this.cartItems.find(item => item.id === product.id);
        if (existing) {
            existing.qty += product.qty;
        } else {
            this.cartItems.push({ ...product, qty: product.qty });
        }
        this.saveToStorage();
        this.updateTotals();
        this.render();
        // Dispatch cartUpdated globally
        document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { totalQty: this.getTotalQty() } }));
    }

    removeItem(id) {
        this.cartItems = this.cartItems.filter(item => item.id !== id);
        this.saveToStorage();
        this.updateTotals();
        this.render();
        document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { totalQty: this.getTotalQty() } }));
    }

    updateQty(id, delta) {
        const item = this.cartItems.find(item => item.id === id);
        if (item) {
            item.qty = Math.max(1, item.qty + delta);
            this.saveToStorage();
            this.updateTotals();
            this.render();
            document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { totalQty: this.getTotalQty() } }));
        }
    }

    applyCoupon(code) {
        this.coupon = code.toUpperCase();
        this.updateTotals();
        this.render();
    }

    getSubtotal() {
        return this.cartItems.reduce((sum, item) => sum + (item.price * (1 - item.discount / 100) * item.qty), 0);
    }

    getBulkDiscount() {
        const totalQty = this.getTotalQty();
        if (totalQty >= 5) {
            return 0.05; // 5% off for bulk
        }
        return 0;
    }

    getCouponDiscount() {
        if (this.coupon === 'SAVE10') {
            return 0.10; // 10% off
        }
        return 0;
    }

    getTotal() {
        const subtotal = this.getSubtotal();
        const bulkDiscount = this.getBulkDiscount();
        const couponDiscount = this.getCouponDiscount();
        const totalDiscount = subtotal * (bulkDiscount + couponDiscount);
        return subtotal - totalDiscount;
    }

    getTotalQty() {
        return this.cartItems.reduce((sum, item) => sum + item.qty, 0);
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.cartItems));
    }

    updateTotals() {
        // Real-time update logic here if needed for external components
    }

    render() {
        const subtotal = this.getSubtotal();
        const bulkDiscount = this.getBulkDiscount();
        const couponDiscount = this.getCouponDiscount();
        const total = this.getTotal();
        const bulkDiscountAmt = subtotal * bulkDiscount;
        const couponDiscountAmt = subtotal * couponDiscount;

        const itemsHTML = this.cartItems.map(item => {
            const itemPrice = item.price * (1 - item.discount / 100);
            return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--spacing-sm); border-bottom: 1px solid var(--border-color);" data-item-id="${item.id}">
                    <img src="${item.image}" alt="${item.title}" style="width: 50px; height: 50px; object-fit: cover; border-radius: var(--border-radius);">
                    <div style="flex: 1; margin: 0 var(--spacing-md);">
                        <h4>${item.title}</h4>
                        <p>$${itemPrice.toFixed(2)} each</p>
                    </div>
                    <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                        <button class="qty-btn btn btn-secondary" data-action="decrease" data-id="${item.id}" style="padding: 0.25rem;">-</button>
                        <span class="qty">${item.qty}</span>
                        <button class="qty-btn btn btn-secondary" data-action="increase" data-id="${item.id}" style="padding: 0.25rem;">+</button>
                        <button class="remove-btn btn btn-danger" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            `;
        }).join('');

        this.container.innerHTML = `
            <aside class="cart-panel hidden" style="position: fixed; top: 0; right: -300px; width: 300px; height: 100vh; background: white; box-shadow: -2px 0 10px rgba(0,0,0,0.1); z-index: 200; padding: var(--spacing-md); overflow-y: auto; transition: right 0.3s ease;">
                <h2>Shopping Cart</h2>
                <div class="cart-items">
                    ${this.cartItems.length ? itemsHTML : '<p>Your cart is empty.</p>'}
                </div>
                <div class="totals" style="margin-top: var(--spacing-lg);">
                    <div style="display: flex; justify-content: space-between; margin-bottom: var(--spacing-sm);">
                        <span>Subtotal:</span>
                        <span>$${subtotal.toFixed(2)}</span>
                    </div>
                    ${bulkDiscount > 0 ? `
                        <div style="display: flex; justify-content: space-between; margin-bottom: var(--spacing-sm); color: var(--success-color);">
                            <span>Bulk Discount (${(bulkDiscount * 100).toFixed(0)}%):</span>
                            <span>-$${bulkDiscountAmt.toFixed(2)}</span>
                        </div>
                    ` : ''}
                    ${couponDiscount > 0 ? `
                        <div style="display: flex; justify-content: space-between; margin-bottom: var(--spacing-sm); color: var(--success-color);">
                            <span>Coupon (${this.coupon}):</span>
                            <span>-$${couponDiscountAmt.toFixed(2)}</span>
                        </div>
                    ` : ''}
                    <hr>
                    <div style="display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: bold;">
                        <span>Total:</span>
                        <span>$${total.toFixed(2)}</span>
                    </div>
                </div>
                <div class="cart-actions" style="margin-top: var(--spacing-lg);">
                    <div class="form-group">
                        <label for="coupon-input">Coupon Code</label>
                        <input type="text" id="coupon-input" placeholder="Enter code (e.g., SAVE10)">
                        <button id="apply-coupon-btn" class="btn btn-primary">Apply</button>
                    </div>
                    ${this.cartItems.length ? `<button class="btn btn-primary proceed-checkout" style="width: 100%;">Proceed to Checkout</button>` : ''}
                    <button class="btn btn-secondary close-cart" style="width: 100%; margin-top: var(--spacing-sm);">Close</button>
                </div>
            </aside>
            <div class="cart-overlay hidden" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 150;" onclick="document.querySelector('.cart-panel').classList.add('hidden'); document.querySelector('.cart-overlay').classList.add('hidden');"></div>
        `;

        // Delegate events after render
        this.attachDelegatedEvents();
    }

    attachDelegatedEvents() {
        // Remove buttons
        this.container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.removeItem(parseInt(e.target.dataset.id));
            });
        });

        // Quantity buttons
        this.container.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const delta = e.target.dataset.action === 'increase' ? 1 : -1;
                this.updateQty(id, delta);
            });
        });

        // Apply coupon
        const applyBtn = this.container.querySelector('#apply-coupon-btn');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                const input = this.container.querySelector('#coupon-input');
                this.applyCoupon(input.value);
            });
        }

        // Proceed to checkout
        const proceedBtn = this.container.querySelector('.proceed-checkout');
        if (proceedBtn) {
            proceedBtn.addEventListener('click', () => {
                document.dispatchEvent(new CustomEvent('proceedToCheckout'));
            });
        }

        // Close cart
        const closeBtn = this.container.querySelector('.close-cart');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.toggleVisibility());
        }
    }

    attachEvents() {
        // Initial attach not needed; delegated in render
    }

    toggleVisibility() {
        const panel = this.container.querySelector('.cart-panel');
        const overlay = this.container.querySelector('.cart-overlay');
        panel.classList.toggle('hidden');
        overlay.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) {
            panel.style.right = '0';
        } else {
            panel.style.right = '-300px';
        }
    }
}