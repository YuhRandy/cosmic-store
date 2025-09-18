import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://cosmic-api-fy4x.onrender.com"
    : "/api"; // Use proxy in development

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.token;
    console.log('Upload service token:', token);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else {
      console.warn('No token available for upload request');
    }
    // Do not set Content-Type for multipart/form-data; let the browser handle it
    return headers;
  },
});

export const uploadApi = createApi({
  reducerPath: "uploadApi",
  baseQuery,
  tagTypes: ["Uploads"],
  endpoints: (builder) => ({
    uploadProductImages: builder.mutation({
      query: ({ images, productId }) => ({
        url: "/upload/product-images",
        method: "POST",
        body: (() => {
          const formData = new FormData();
          images.forEach(file => formData.append("images", file));
          formData.append("productId", productId || `temp-${Date.now()}`);
          return formData;
        })(),
      }),
      invalidatesTags: ["Uploads"],
      transformErrorResponse: (response, meta, arg) => {
        console.error('Upload product images error:', { response, meta, arg });
        return response;
      },
    }),
    uploadSingleFile: builder.mutation({
      query: (file) => ({
        url: "/upload/single",
        method: "POST",
        body: (() => {
          const formData = new FormData();
          formData.append("file", file);
          return formData;
        })(),
      }),
      invalidatesTags: ["Uploads"],
    }),
    uploadMultipleFiles: builder.mutation({
      query: (files) => ({
        url: "/upload/multiple",
        method: "POST",
        body: (() => {
          const formData = new FormData();
          files.forEach(file => formData.append("files", file));
          return formData;
        })(),
      }),
      invalidatesTags: ["Uploads"],
    }),
    getFileInfo: builder.query({
      query: (publicId) => `/upload/file/${publicId}`,
      providesTags: (result, error, publicId) => [{ type: "Uploads", id: publicId }],
    }),
    updateFileTransformation: builder.mutation({
      query: ({ publicId, transformation }) => ({
        url: `/upload/file/${publicId}/transformation`,
        method: "PATCH",
        body: transformation,
      }),
      invalidatesTags: (result, error, { publicId }) => [{ type: "Uploads", id: publicId }, "Uploads"],
    }),
    addFileTags: builder.mutation({
      query: ({ publicId, tags }) => ({
        url: `/upload/file/${publicId}/tags`,
        method: "POST",
        body: { tags },
      }),
      invalidatesTags: (result, error, { publicId }) => [{ type: "Uploads", id: publicId }, "Uploads"],
    }),
    removeFileTags: builder.mutation({
      query: ({ publicId, tags }) => ({
        url: `/upload/file/${publicId}/tags`,
        method: "DELETE",
        body: { tags },
      }),
      invalidatesTags: (result, error, { publicId }) => [{ type: "Uploads", id: publicId }, "Uploads"],
    }),
    getFileUrl: builder.query({
      query: ({ publicId, transformation }) => ({
        url: `/upload/file/${publicId}/url`,
        params: transformation ? { transformation } : undefined,
      }),
      providesTags: (result, error, { publicId }) => [{ type: "Uploads", id: publicId }],
    }),
    deleteFile: builder.mutation({
      query: (publicId) => ({
        url: `/upload/file`,
        method: "DELETE",
        body: { publicId },
      }),
      invalidatesTags: ["Uploads"],
    }),
    deleteMultipleFiles: builder.mutation({
      query: (publicIds) => ({
        url: `/upload/files`,
        method: "DELETE",
        body: { publicIds },
      }),
      invalidatesTags: ["Uploads"],
    }),
    uploadCategoryImage: builder.mutation({
      query: (file) => ({
        url: "/upload/category-images",
        method: "POST",
        body: (() => {
          const formData = new FormData();
          formData.append("image", file);
          return formData;
        })(),
      }),
      invalidatesTags: ["Uploads"],
    }),
    uploadUserAvatar: builder.mutation({
      query: (file) => ({
        url: "/upload/user-avatar",
        method: "POST",
        body: (() => {
          const formData = new FormData();
          formData.append("avatar", file);
          return formData;
        })(),
      }),
      invalidatesTags: ["Uploads"],
    }),
  }),
});

export const {
  useUploadProductImagesMutation,
  useUploadSingleFileMutation,
  useUploadMultipleFilesMutation,
  useGetFileInfoQuery,
  useUpdateFileTransformationMutation,
  useAddFileTagsMutation,
  useRemoveFileTagsMutation,
  useGetFileUrlQuery,
  useDeleteFileMutation,
  useDeleteMultipleFilesMutation,
  useUploadCategoryImageMutation,
  useUploadUserAvatarMutation,
} = uploadApi;