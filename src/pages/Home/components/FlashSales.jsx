import Button from "@components/Button";
import ProductCard from "@components/ProductCard";
import SectionTitle from "@components/SectionTitle";
import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { useGetAllProductsQuery } from "@app/services/product.service";

const FlashSales = () => {
  const { data, isLoading, isError } = useGetAllProductsQuery();
  // Ensure products is always an array
  const products = Array.isArray(data?.products) ? data.products : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const productsPerView = 4;

  const flashSaleProducts = products.filter((product) => product.isOnSale);

  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 23,
    minutes: 23,
    seconds: 59,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) {
          seconds = 59;
          minutes--;
          if (minutes < 0) {
            minutes = 59;
            hours--;
            if (hours < 0) {
              hours = 23;
              days--;
              if (days < 0) {
                return { days: 0, hours: 0, minutes: 0, seconds: 0 };
              }
            }
          }
        }
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    setCurrentIndex((prev) =>
      Math.min(prev + 1, Math.ceil(flashSaleProducts.length / productsPerView) - 1)
    );
  };

  const startIndex = currentIndex * productsPerView;
  const visibleProducts = flashSaleProducts.slice(startIndex, startIndex + productsPerView);

  if (isLoading) return <p className="text-center py-4 text-gray-600">Loading flash sales...</p>;
  if (isError) return <p className="text-center py-4 text-red-500">Failed to load flash sales.</p>;
  if (flashSaleProducts.length === 0)
    return <p className="text-center py-4 text-gray-600">No flash sale products available.</p>;

  return (
    <section className="px-4 my-16" id="flash-sales">
      <div className="max-w-6xl mx-auto">
        <SectionTitle title="Today's" />
        <div className="flex justify-between items-center gap-4 mb-14">
          {/* Timer + Title */}
          <div className="max-w-2xl flex justify-between items-end flex-1 flex-wrap gap-4">
            <h3 className="text-xl md:text-3xl font-medium tracking-wide whitespace-nowrap">
              Flash Sales
            </h3>
            <div className="flex gap-2 items-end">
              {["days", "hours", "minutes", "seconds"].map((unit, idx) => (
                <React.Fragment key={unit}>
                  <div className="flex flex-col">
                    <span className="text-xs md:text-sm text-gray-600">
                      {unit.charAt(0).toUpperCase() + unit.slice(1)}
                    </span>
                    <span className="text-xl md:text-3xl font-semibold text-gray-800">
                      {timeLeft[unit].toString().padStart(2, "0")}
                    </span>
                  </div>
                  {idx < 3 && (
                    <span className="text-red-500 text-2xl font-semibold mb-1">:</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          {/* Navigation */}
          <div className="flex gap-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`p-2 rounded-full transition-colors ${
                currentIndex === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
              aria-label="Previous product"
            >
              <FaArrowLeft />
            </button>
            <button
              onClick={handleNext}
              disabled={
                currentIndex === Math.ceil(flashSaleProducts.length / productsPerView) - 1
              }
              className={`p-2 rounded-full transition-colors ${
                currentIndex ===
                Math.ceil(flashSaleProducts.length / productsPerView) - 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
              aria-label="Next product"
            >
              <FaArrowRight />
            </button>
          </div>
        </div>
        {/* Product Cards */}
        <div className="flex gap-4 overflow-x-auto pb-8 -mx-4 px-4 scrollbar-hide">
          {visibleProducts.map((product) => (
            <div key={product.id} className="flex-shrink-0 w-60">
              <ProductCard
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.salePrice || product.price}
                discount={
                  product.salePrice
                    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
                    : 0
                }
                image={product.images?.[0] || "/src/assets/images/placeholder.png"}
                isNew={product.isFeatured}
                rating={product.averageRating || 4.5}
                reviewCount={product.reviewCount || 0}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-center mt-8">
          <Button variant="primary">View All Products</Button>
        </div>
      </div>
    </section>
  );
};

export default FlashSales;
