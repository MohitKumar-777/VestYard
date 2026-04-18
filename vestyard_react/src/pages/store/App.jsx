import { GlobalHistory } from "./components/GlobalHistory";
import { CartProvider } from "./context/CartContext";
import { ProductProvider } from "./context/ProductContext";
import { ReviewProvider } from "./context/ReviewContext";
import { HelmetProvider } from "react-helmet-async";
import Spinner from "./components/Spinner";
import Layout from "./layout/Layout";
import {
  Cart,
  Checkout,
  Confirmation,
  NotFound,
  ProductDetails,
  ProductList,
} from "./pages";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";
import "./store.css";

function App() {
  return (
    <HelmetProvider>
      <ProductProvider>
        <ReviewProvider>
          <CartProvider>
            <GlobalHistory />
            <Suspense
              fallback={
                <Layout>
                  <Spinner size={100} />
                </Layout>
              }
            >
              <Toaster position="top-right" />
              <div className="store-scope">
                <Routes>
                  <Route path="cart/checkout" element={<Checkout />} />
                  <Route path="cart/success" element={<Confirmation />} />

                  <Route index element={<ProductList />} />
                  <Route path="products/:slug/" element={<ProductDetails />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="*" element={<NotFound />}></Route>
                </Routes>
              </div>
            </Suspense>
          </CartProvider>
        </ReviewProvider>
      </ProductProvider>
    </HelmetProvider>
  );
}

export default App;
