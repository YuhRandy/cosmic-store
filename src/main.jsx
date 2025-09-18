import "@assets/styles/index.css";
import "./index.css";
import { AppProvider } from "@providers";
import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store, RefreshTokenComponent } from "@app/store";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
    <RefreshTokenComponent />
      <AppProvider />
    </Provider>
  </React.StrictMode>
);