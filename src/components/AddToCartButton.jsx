import React from 'react';
import { useCart } from '@context/CartContext';

const AddToCartButton = ({ product, className = '' }) => {
  const { addToCart } = useCart();
  
  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      // Include any other product details you want to store in the cart
    });
  };

  return (
    <button
      onClick={handleAddToCart}
      className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors ${className}`}
    >
      Add to Cart
    </button>
  );
};

export default AddToCartButton;
