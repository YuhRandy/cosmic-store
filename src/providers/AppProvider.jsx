import { store } from "@app";
import { router } from "@router";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { CartProvider } from "@context/CartContext";

export const AppProvider = () => (
  <Provider store={store}>
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  </Provider>
);
