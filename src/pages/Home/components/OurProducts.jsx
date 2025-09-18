import Button from "@components/Button";
import ProductCard from "@components/ProductCard";
import SectionTitle from "@components/SectionTitle";
import React, { useState } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { useGetAllProductsQuery } from "@app/services/product.service";
import { logoutUser } from "@app/services/auth.service";
import { useNavigate } from "react-router-dom";

const OurProducts = () => {
  const { data, isLoading, isError } = useGetAllProductsQuery();
  // Ensure products is always an array
  const products = Array.isArray(data?.products) ? data.products : [];

  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  const productsPerPage = 8;
  const totalPages = Math.ceil(products.length / productsPerPage) || 1;

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handleLogout = async () => {
    await logoutUser(navigate);
  };

  const startIndex = (currentPage - 1) * productsPerPage;
  const currentProducts = products.slice(startIndex, startIndex + productsPerPage);

  if (isLoading) return <p className="text-center py-4 text-gray-600">Loading products...</p>;
  if (isError) return <p className="text-center py-4 text-red-500">Failed to load products.</p>;

  return (
    <section className="px-4 my-16" id="our-products">
      <div className="max-w-6xl mx-auto">
        <SectionTitle title="Our Products" />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Explore Our Products</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`p-2 rounded-full transition-colors ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
              aria-label="Previous page"
            >
              <FaArrowLeft />
            </button>
            <span className="text-sm font-medium text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`p-2 rounded-full transition-colors ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
              aria-label="Next page"
            >
              <FaArrowRight />
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentProducts.map((product) => (
            <ProductCard
              key={product.id}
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
          ))}
        </div>
        <div className="flex justify-center mt-14">
          <Button variant="primary">View All Products</Button>
        </div>
      </div>
    </section>
  );
};

export default OurProducts;
