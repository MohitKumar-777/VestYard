import { GlobalHistory } from "pages/store/components/GlobalHistory";
import { CartProvider } from "pages/store/context/CartContext";
import { ProductProvider } from "pages/store/context/ProductContext";
import { ReviewProvider } from "pages/store/context/ReviewContext";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <HelmetProvider>
    <ProductProvider>
      <ReviewProvider>
        <CartProvider>
          <BrowserRouter>
            <GlobalHistory />
            <App />
          </BrowserRouter>
        </CartProvider>
      </ReviewProvider>
    </ProductProvider>
  </HelmetProvider>
);
