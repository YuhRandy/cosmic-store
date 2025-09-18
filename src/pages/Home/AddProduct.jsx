import React, { useState, useRef, useEffect } from 'react';
import { useCreateProductMutation } from "../../app/services/product.service";
import { useGetAllCategoriesQuery } from "../../app/services/category.service";
import { useUploadProductImagesMutation } from "../../app/services/upload.service";
import { toast } from 'react-toastify';
import imageCompression from 'browser-image-compression';
import { useSelector, useDispatch } from 'react-redux';
import { useRefreshTokenMutation } from "../../app/services/auth.service";

const AddProductForm = ({ onClose }) => {
  const dispatch = useDispatch();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [uploadProductImages, { isLoading: isUploading }] = useUploadProductImagesMutation();
  const { data: categoriesResponse, isLoading: isLoadingCategories, error: categoriesError } = useGetAllCategoriesQuery();
  const [refreshTokenMutation] = useRefreshTokenMutation();
  const token = useSelector(state => state.auth.token);
  const refreshToken = useSelector(state => state.auth.refreshToken);
  const fileInputRef = useRef(null);

  const categories = Array.isArray(categoriesResponse?.data) ? categoriesResponse.data : [];

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    salePrice: '',
    stock: 100,
    sku: '',
    weight: 0.5,
    dimensions: '',
    isActive: true,
    isFeatured: false,
    isOnSale: false,
    categoryId: '',
    images: []
  });

  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    if (categories.length > 0 && !formData.categoryId) {
      setFormData(prev => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const compressImages = async (files) => {
    const options = {
      maxSizeMB: 0.5,
      maxWidthOrHeight: 1024,
      useWebWorker: true
    };
    return Promise.all(
      files.map(async (file) => await imageCompression(file, options))
    );
  };

  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files).slice(0, 5);
    if (selectedFiles.length === 0) return;

    try {
      console.log('Token before upload:', token);
      if (!token && refreshToken) {
        console.log('No token, attempting to refresh...');
        await refreshTokenMutation(refreshToken).unwrap();
        const updatedToken = useSelector(state => state.auth.token);
        if (!updatedToken) {
          throw new Error('Token refresh failed');
        }
      } else if (!token) {
        toast.error('Authentication token missing.');
        return;
      }

      const compressedFiles = await compressImages(selectedFiles);
      const formData = new FormData();
      compressedFiles.forEach(file => formData.append("images", file));
      formData.append("productId", `temp-${Date.now()}`);
      const response = await uploadProductImages({ images: compressedFiles }).unwrap();
      console.log('Upload response:', response);
      console.log('Raw files array:', response.data?.files);
      const imageUrls = response.data?.files?.map(file => file.url || file.secure_url || file.location) || [];
      console.log('Extracted image URLs:', imageUrls);
      if (imageUrls.length === 0 || imageUrls.includes(undefined)) {
        console.warn('No valid image URLs extracted from response');
        toast.error('Failed to extract image URLs from server response');
        return;
      }
      setFormData(prev => ({ ...prev, images: imageUrls }));

      const previews = await Promise.all(
        compressedFiles.map(file => new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        }))
      );
      setImagePreviews(previews);
    } catch (error) {
      console.error('Error uploading images:', error);
      console.log('Upload error details:', {
        status: error.status,
        data: error.data,
        message: error.data?.message
      });
      toast.error(error.data?.message || 'Failed to upload images. Please try again or contact support.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('handleSubmit called with formData:', formData);

    if (!Array.isArray(formData.images) || formData.images.length === 0) {
      console.log('No images uploaded, showing toast error');
      toast.error('Please upload at least one product image', { toastId: 'no-images-error' });
      return;
    }

    const payload = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price) || 0,
      salePrice: parseFloat(formData.salePrice) || undefined,
      images: formData.images,
      stock: parseInt(formData.stock) || 0,
      sku: formData.sku || `SKU-${Date.now()}`,
      weight: parseFloat(formData.weight) || 0,
      dimensions: formData.dimensions || "N/A",
      isActive: formData.isActive,
      isFeatured: formData.isFeatured,
      isOnSale: formData.isOnSale,
      categoryId: formData.categoryId
    };

    try {
      console.log('Token before product creation:', token);
      if (!token && refreshToken) {
        console.log('No token, attempting to refresh...');
        await refreshTokenMutation(refreshToken).unwrap();
      } else if (!token) {
        console.log('No token, showing toast error');
        toast.error('Authentication token missing.', { toastId: 'no-token-error' });
        return;
      }
      const response = await createProduct(payload).unwrap();
      console.log('Create product response:', response);
      toast.success('Product added successfully!', { toastId: 'product-success' });
      onClose();
    } catch (error) {
      console.error('Error creating product:', error);
      console.log('Create product error details:', {
        status: error.status,
        data: error.data,
        message: error.data?.message
      });
      toast.error(error.data?.message || 'Failed to add product. Please try again or contact support.', { toastId: 'product-error' });
    }
  };

  if (categoriesError) {
    return (
      <div className="text-center py-4 text-red-500">
        Failed to load categories: {categoriesError?.data?.message || 'Server error. Please try again or contact support.'}
      </div>
    );
  }

  if (isLoadingCategories) {
    return <div className="text-center py-4">Loading categories...</div>;
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">Add New Product</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 transition-colors">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Sale Price ($)</label>
              <input
                type="number"
                name="salePrice"
                value={formData.salePrice}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Stock</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">SKU</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Weight (kg)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                step="0.1"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Dimensions</label>
              <input
                type="text"
                name="dimensions"
                value={formData.dimensions}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Active</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Featured</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                name="isOnSale"
                checked={formData.isOnSale}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">On Sale</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="text-sm text-yellow-600 mt-2">No categories available. Please add categories in the admin panel.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Product Images (Max 5)</label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              disabled={isUploading}
            />
            {imagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                {imagePreviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="h-32 w-full object-contain rounded-lg border border-gray-300"
                  />
                ))}
              </div>
            )}
            {isUploading && <div className="text-center py-2 text-gray-600">Uploading images...</div>}
          </div>
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || isUploading}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Adding...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductForm;