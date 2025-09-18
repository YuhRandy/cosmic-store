import React from "react";
import Button from "@components/Button";
import { useCart } from "@context/CartContext";
import { Link } from "react-router-dom";

function CartForm() {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    cartTotal,
    cartCount,
    clearCart
  } = useCart();

  if (cartCount === 0) {
    return (
      <section className="max-w-6xl mx-auto my-8 mb-16 px-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <p className="mb-6">Looks like you haven't added any products to your cart yet.</p>
        <Link to="/">
          <Button 
            variant="primary" 
            text="Continue Shopping" 
            width="fit"
          />
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto my-8 mb-16 px-4">
      <div className="flex flex-col gap-4">
        {/* Header Row */}
        <div className="font-bold grid text-left py-3 border-b-2 grid-cols-4">
          <p>Product</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Subtotal</p>
        </div>

        {/* Cart Items */}
        {cartItems.map((item) => (
          <div key={item.id} className="grid grid-cols-4 gap-4 text-left py-3 border-b-2 items-center">
            <div className="flex flex-row gap-4 items-center">
              <div className="relative w-20 h-20">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                  aria-label="Remove item"
                >
                  ×
                </button>
              </div>
              <p>{item.name}</p>
            </div>
            <p>${item.price.toFixed(2)}</p>
            <div>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => updateQuantity(item.id, e.target.value)}
                className="border w-20 border-gray-500 rounded-lg px-3 py-1"
              />
            </div>
            <p>${(item.price * item.quantity).toFixed(2)}</p>
          </div>
        ))}

        <div className="flex flex-row justify-between mt-8">
          <Link to="/">
            <Button
              variant="secondary"
              text="Continue Shopping"
              width="fit"
            />
          </Link>
          <button
            onClick={clearCart}
            className="px-4 py-2 border border-red-500 text-red-500 rounded-md hover:bg-red-50 transition-colors"
          >
            Clear Cart
          </button>
        </div>

        <div className="flex flex-col lg:flex-row justify-between mt-6 md:mt-8 gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Coupon Code"
              className="h-fit text-sm text-gray-700 border rounded-lg p-3 border-gray-400"
            />
            <Button
              variant="primary"
              text="Apply Coupon"
              width="fit"
            />
          </div>
          <div className="w-full lg:w-1/2 flex flex-col p-6 border border-gray-800 rounded-lg">
            <div>
              <p className="font-bold text-lg mb-4">Cart Total</p>
              <div className="flex flex-row text-sm justify-between py-3 border-b-2 border-gray-300">
                <p>Subtotal</p>
                <p>${cartTotal.toFixed(2)}</p>
              </div>
              <div className="flex flex-row text-sm justify-between py-3 border-b-2 border-gray-300">
                <p>Shipping</p>
                <p>Free</p>
              </div>
              <div className="flex flex-row text-lg font-bold justify-between py-3">
                <p>Total</p>
                <p>${cartTotal.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex justify-center mt-4">
              <Link to="/checkout" className="w-full">
                <Button
                  variant="primary"
                  text="Proceed to Checkout"
                  width="full"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CartForm;
