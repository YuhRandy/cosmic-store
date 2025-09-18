import Button from "@components/Button";
import ProductCard from "@components/ProductCard";
import SectionTitle from "@components/SectionTitle";
import React from "react";
import { useGetAllProductsQuery } from "@app/services/product.service";

const BestSellingProducts = () => {
  const { data, isLoading, isError } = useGetAllProductsQuery();
  // Ensure products is always an array
  const products = Array.isArray(data?.products) ? data.products : [];

  const bestSellingProducts = [...products]
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 4);

  if (isLoading) return <p className="text-center py-4 text-gray-600">Loading best sellers...</p>;
  if (isError) return <p className="text-center py-4 text-red-500">Failed to load best sellers.</p>;
  if (bestSellingProducts.length === 0)
    return <p className="text-center py-4 text-gray-600">No best-selling products available.</p>;

  return (
    <section className="px-4 my-16" id="best-selling">
      <div className="mx-auto max-w-6xl">
        <SectionTitle title="This Month" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-14">
          <h3 className="text-2xl md:text-3xl font-medium tracking-wide text-gray-800">
            Best Selling Products
          </h3>
          <Button variant="primary">View All</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellingProducts.map((product) => (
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
      </div>
    </section>
  );
};

export default BestSellingProducts;
