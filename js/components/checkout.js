// js/components/checkout.js
// Checkout Component - Mock summary, listens for proceedToCheckout
export class Checkout {
    constructor(container, cartInstance) {
        this.container = container;
        this.cart = cartInstance; // Reference to cart for data
        this.render();
        // Listen for proceedToCheckout globally
        document.addEventListener('proceedToCheckout', () => this.show());
        // Listen for cartUpdated globally
        document.addEventListener('cartUpdated', () => this.render());
    }

    show() {
        this.container.classList.remove('hidden');
    }

    hide() {
        this.container.classList.add('hidden');
    }

    render() {
        // Use cart data for summary
        const subtotal = this.cart.getSubtotal();
        const bulkDiscount = this.cart.getBulkDiscount();
        const couponDiscount = this.cart.getCouponDiscount();
        const total = this.cart.getTotal();

        const itemsHTML = this.cart.cartItems.map(item => {
            const itemPrice = item.price * (1 - item.discount / 100);
            return `
                <div style="display: flex; justify-content: space-between; margin-bottom: var(--spacing-sm);">
                    <span>${item.title} x ${item.qty}</span>
                    <span>$${(itemPrice * item.qty).toFixed(2)}</span>
                </div>
            `;
        }).join('');

        this.container.innerHTML = `
            <section class="checkout hidden" style="padding: var(--spacing-xl) 0; background: white; margin-top: var(--spacing-xl);">
                <div class="container">
                    <h2>Checkout</h2>
                    <div class="summary" style="background: var(--light-color); padding: var(--spacing-md); border-radius: var(--border-radius); margin-bottom: var(--spacing-lg);">
                        <h3>Order Summary</h3>
                        ${itemsHTML}
                        <hr>
                        <div style="display: flex; justify-content: space-between; margin-bottom: var(--spacing-sm);">
                            <span>Subtotal:</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        ${bulkDiscount > 0 ? `<div style="display: flex; justify-content: space-between; color: var(--success-color);"><span>Bulk Discount:</span><span>-$${(subtotal * bulkDiscount).toFixed(2)}</span></div>` : ''}
                        ${couponDiscount > 0 ? `<div style="display: flex; justify-content: space-between; color: var(--success-color);"><span>Coupon:</span><span>-$${(subtotal * couponDiscount).toFixed(2)}</span></div>` : ''}
                        <div style="display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: bold; margin-top: var(--spacing-sm);">
                            <span>Total:</span>
                            <span>$${total.toFixed(2)}</span>
                        </div>
                    </div>
                    <form class="mock-form" style="max-width: 400px; margin: 0 auto;">
                        <div class="form-group">
                            <label for="name">Full Name</label>
                            <input type="text" id="name" required>
                        </div>
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" required>
                        </div>
                        <div class="form-group">
                            <label for="address">Address</label>
                            <textarea id="address" rows="3" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%;">Place Order (Mock)</button>
                    </form>
                </div>
            </section>
        `;

        // Mock form submit
        this.container.querySelector('form').addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Order placed successfully! (Mock)');
            this.cart.cartItems = []; // Clear cart
            this.cart.saveToStorage();
            this.cart.render();
            document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { totalQty: 0 } }));
            this.hide();
        });
    }

    attachEvents() {
        // Moved to constructor for global listens
    }
}