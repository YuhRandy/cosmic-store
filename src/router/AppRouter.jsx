import Layout from "@layouts/Layout";
import Home  from "@pages/Home/Home";
import About from "@pages/About/About";
import Account from "@pages/Account/Account";
import Login from "@pages/Authentication/Login";
import Register from "@pages/Authentication/Register";
import Cart from "@pages/Cart/Cart";
import { createBrowserRouter } from "react-router-dom";
import ProductDetails from "@pages/ProductDetails/ProductDetails";
import Checkout from "@pages/Checkout/Checkout";
import VendorDashboard from "@pages/VendorPages/Dashboard/VendorDashboard";
import Orders from "@pages/VendorPages/Orders/Orders";
import VendorLogin from "@pages/VendorPages/components/VendorLogin";
import Contact from "@pages/contact/Contact";
import ProtectedRoute from "@pages/VendorPages/components/ProtectedRoute";

const children = [
  { element: <Register />, path: "/" },
  { element: <Register />, path: "/register" },
  { element: <Login />, path: "/login" },
  { element: <Home />, path: "/home" },
  { element: <VendorDashboard />, path: "/dashboard" },
  { element: <Contact />, path: "/contact" },
  { element: <About />, path: "/about" },
  { element: <ProductDetails />, path: "/product/:id" },
  { element: <Cart />, path: "/cart" },
  { element: <Checkout />, path: "/checkout" },
  { element: <Account />, path: "/account" },
  { element: <VendorLogin />, path: "/vendorlogin" },
];

export const router = createBrowserRouter([
  {
    element: <Layout />,
    path: "",
    errorElement: (
      <a href="/" className="text-center">
        This page does not exist
      </a>
    ),
    children,
  },
  {
    element: (
      <ProtectedRoute isAuthenticated={true} userRole="vendor">
        <></>
      </ProtectedRoute>
    ),
    path: "/vendor",
    errorElement: (
      <a href="/" className="text-center">
        This page does not exist
      </a>
    ),
    children: [
      { element: <VendorDashboard />, index: true }, // /vendor
      { element: <Orders />, path: "orders" }, // /vendor/orders
      { element: <h1>Page not implemented</h1>, path: "*" }, // Fallback
    ],
  },
]);