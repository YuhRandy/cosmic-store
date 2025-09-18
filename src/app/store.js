import { configureStore } from "@reduxjs/toolkit";
import { cartApi } from "@app/services/cart.service";
import { productApi } from "@app/services/product.service";
import { categoryApi } from "@app/services/category.service";
import { authApi } from "@app/services/auth.service";
import { adminApi } from "./services/admin.services";
import { uploadApi } from "@app/services/upload.service";
import authReducer from "@app/features/auth/authSlice";
import { useSelector } from 'react-redux';
import { useRefreshTokenMutation } from "@app/services/auth.service";
import { useEffect } from 'react';

const refreshTokenOnLoad = () => {
  const RefreshTokenComponent = () => {
    const refreshToken = useSelector(state => state.auth.refreshToken);
    const [refreshTokenMutation, { isLoading, error }] = useRefreshTokenMutation();

    useEffect(() => {
      if (refreshToken) {
        console.log("Attempting to refresh token with:", refreshToken);
        refreshTokenMutation(refreshToken).catch(error => {
          console.error('Failed to refresh token on load:', error);
          window.location.href = "/login";
        });
      } else {
        console.log("No refresh token found, skipping refresh.");
      }
    }, []); // Run only on mount

    useEffect(() => {
      if (error) {
        console.error('Refresh token mutation error:', error);
      }
    }, [error]);

    return null;
  };

  return RefreshTokenComponent;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [cartApi.reducerPath]: cartApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
    [uploadApi.reducerPath]: uploadApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(cartApi.middleware)
      .concat(productApi.middleware)
      .concat(categoryApi.middleware)
      .concat(authApi.middleware)
      .concat(adminApi.middleware)
      .concat(uploadApi.middleware),
});

export const RefreshTokenComponent = refreshTokenOnLoad();