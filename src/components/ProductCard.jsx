import React from "react";
import { IoIosHeartEmpty } from "react-icons/io";
import AddToCartButton from "./AddToCartButton";

const ProductCard = ({
  _id,
  name,
  price,
  salePrice,
  images = [],
  isNew,
  discount,
  rating = 0,
  reviewCount = 0,
}) => {
  const finalPrice = salePrice ?? price; // if salePrice exists, use it
  const discountPercent =
    discount ?? (price && salePrice ? Math.round(((price - salePrice) / price) * 100) : 0);

  const product = {
    id: _id,
    name,
    price: finalPrice,
    image: images[0], // first product image
    originalPrice: price,
  };

  return (
    <div className="min-w-[270px] max-md:flex-1 gap-4 flex flex-col font-semibold">
      <div className="rounded-md overflow-hidden relative group">
        <div className="w-full h-[250px] bg-secondary flex items-center justify-center">
          <div>
            <img
              src={images[0] || "/placeholder.png"}
              alt={name}
              className="max-h-[180px] object-contain"
            />
          </div>
          {/* Wishlist Icon */}
          <div className="absolute right-2 top-2 text-xl flex flex-col gap-2">
            <div className="bg-white p-1.5 rounded-full hover:bg-primary hover:text-white transition-colors cursor-pointer">
              <IoIosHeartEmpty />
            </div>
          </div>
          {/* Badges */}
          <div className="absolute left-2 top-2 text-xs flex flex-col gap-2">
            {isNew && (
              <div className="bg-button1 text-text py-1 px-2 rounded-md">NEW</div>
            )}
            {discountPercent > 0 && (
              <div className="bg-secondary2 py-1 px-2 rounded-md text-text">
                -{discountPercent}%
              </div>
            )}
          </div>
        </div>
        {/* Add to cart button */}
        <div className="absolute bottom-0 w-full opacity-0 group-hover:opacity-100 transition-opacity">
          <AddToCartButton product={product} className="w-full rounded-none" />
        </div>
      </div>
      {/* Product Info */}
      <div className="flex flex-col gap-2 mt-2">
        <h3 className="text-sm md:text-base">{name}</h3>
        <div className="flex gap-3">
          <span className="text-secondary2">${finalPrice.toFixed(2)}</span>
          {price > finalPrice && (
            <span className="line-through opacity-50">${price.toFixed(2)}</span>
          )}
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="text-yellow-400">
                {i < Math.floor(rating) ? "★" : "☆"}
              </span>
            ))}
          </div>
          <span className="opacity-50 text-sm">({reviewCount})</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
