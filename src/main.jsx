import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { UserProvider } from "./Context/UserContext";
import { CartProvider } from "./Context/CartContext";
import { LoaderProvider } from "./Context/LoaderContext";
import { WishlistProvider } from "./Context/WishListContext";
import FullScreenLoader from "./Components/FullScreenLoader/FullScreenLoader";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <UserProvider>
      <CartProvider>
        <WishlistProvider>
          <LoaderProvider>
            <FullScreenLoader />
            <App />
          </LoaderProvider>
        </WishlistProvider>
      </CartProvider>
    </UserProvider>
  </React.StrictMode>
);
