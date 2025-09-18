import React from 'react';
import { useCart } from "@context/CartContext";
import { Link } from 'react-router-dom';
import SubHeader from '@components/SubHeader';
import { FaPaypal, FaApplePay, FaMobileAlt } from 'react-icons/fa';

function Checkout() {
  const { cartItems, cartTotal, cartCount } = useCart();

  if (cartCount === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link to="/">
          <button className="bg-secondary2 text-white px-6 py-2 rounded hover:bg-red-600 transition-colors">
            Continue Shopping
          </button>
        </Link>
      </div>
    );
  }

  const handlePayment = (method) => {
    // In a real app, this would integrate with the respective payment processor
    alert(`Processing payment with ${method}...`);
  };

  return (
    <div>
      <SubHeader
        parentPageHref={<Link to="/cart">Shopping Cart</Link>}
        titleHref={<span className="text-gray-500">Checkout</span>}
      />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>
        
        <div className="flex flex-col gap-8">
          {/* Order Summary */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div>
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t border-gray-200">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          {/* Payment Methods */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold mb-6">Select Payment Method</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* PayPal */}
              <div 
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-500 cursor-pointer transition-colors text-center"
                onClick={() => handlePayment('PayPal')}
              >
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-3">
                  <FaPaypal className="text-blue-500 text-3xl" />
                </div>
                <h3 className="font-medium">PayPal</h3>
                <p className="text-sm text-gray-500 mt-1">Pay with your PayPal account</p>
              </div>

              {/* Apple Pay */}
              <div 
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-black cursor-pointer transition-colors text-center"
                onClick={() => handlePayment('Apple Pay')}
              >
                <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center mb-3">
                  <FaApplePay className="text-black text-3xl" />
                </div>
                <h3 className="font-medium">Apple Pay</h3>
                <p className="text-sm text-gray-500 mt-1">Pay with Apple Pay</p>
              </div>

              {/* MTN Mobile Money */}
              <div 
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-yellow-500 cursor-pointer transition-colors text-center"
                onClick={() => handlePayment('MTN Mobile Money')}
              >
                <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mb-3">
                  <FaMobileAlt className="text-yellow-600 text-3xl" />
                </div>
                <h3 className="font-medium">MTN Mobile Money</h3>
                <p className="text-sm text-gray-500 mt-1">Pay with your MTN Mobile Money account</p>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="font-medium mb-3">Billing Information</h3>
              <p className="text-sm text-gray-600 mb-2">You'll be redirected to the selected payment provider to complete your purchase securely.</p>
              <p className="text-xs text-gray-500">Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our privacy policy.</p>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <Link to="/cart" className="text-blue-600 hover:underline flex items-center">
              ← Return to cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
