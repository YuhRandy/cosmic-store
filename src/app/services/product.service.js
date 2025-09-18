import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://cosmic-api-fy4x.onrender.com"
    : "/api";

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.token;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery,
  tagTypes: ["Products"],
  endpoints: (builder) => ({
    getAllProducts: builder.query({
      query: () => "/products",
      providesTags: ["Products"],
    }),
    createProduct: builder.mutation({
      query: (productData) => ({
        url: "/products",
        method: "POST",
        body: productData,
      }),
      invalidatesTags: ["Products"],
    }),
    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: "Products", id }],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...productData }) => ({
        url: `/products/${id}`,
        method: "PUT",
        body: productData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Products", id }, "Products"],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Products"],
    }),
    getAllCategories: builder.query({
      query: () => "/products/categories/all",
    }),
    getProductsByCategory: builder.query({
      query: (categoryId) => `/products/category/${categoryId}`,
    }),
    getAvailableFilters: builder.query({
      query: () => "/products/filters/available",
    }),
    filterProducts: builder.mutation({
      query: (filterData) => ({
        url: "/products/filter",
        method: "POST",
        body: filterData,
      }),
    }),
    searchProducts: builder.query({
      query: (query) => `/products/search/query?query=${encodeURIComponent(query)}`,
    }),
  }),
});

export const {
  useGetAllProductsQuery,
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetAllCategoriesQuery,
  useGetProductsByCategoryQuery,
  useGetAvailableFiltersQuery,
  useFilterProductsMutation,
  useSearchProductsQuery,
} = productApi;