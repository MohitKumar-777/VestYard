import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const CartContext = createContext();

const baseURL = process.env.NODE_ENV === 'production' ? process.env.REACT_APP_API_URL : "http://localhost:3001/marketplace";

const API = axios.create({
  baseURL,
  withCredentials: true,
});

API.interceptors.request.use(
  function (req) {
    const token = JSON.parse(localStorage.getItem("token"));
    if (token) req.headers["auth-token"] = token;
    return req;
  },
  function (error) {
    return Promise.reject(error);
  }
);

const CartProvider = ({ children }) => {
  const [cartData, setCartData] = useState({ items: [] });
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Helper to load from local storage
  const getLocalCart = () => {
    try {
      const localData = localStorage.getItem("vestyard_cart");
      return localData ? JSON.parse(localData) : { items: [] };
    } catch (e) {
      console.error("Error parsing cart from local storage", e);
      return { items: [] };
    }
  };

  // Helper to save to local storage
  const setLocalCart = (data) => {
    localStorage.setItem("vestyard_cart", JSON.stringify(data));
    setCartData(data); // Also update state
  };

  const fetchCart = async () => {
    setIsLoading(true);
    try {
      // Attempt to fetch from API
      const response = await API.get("/cart");
      setIsAuthenticated(true);
      setCartData({ items: response.data || [] });

      // Check for local items to sync
      const localCart = getLocalCart();
      if (localCart.items.length > 0) {
        await syncLocalToRemote(localCart.items);
      }
    } catch (error) {
      // If unauthorized or error, assume guest and load local
      // console.error("Error fetching cart (likely guest):", error);
      setIsAuthenticated(false);
      setCartData(getLocalCart());
    } finally {
      setIsLoading(false);
    }
  };

  const syncLocalToRemote = async (localItems) => {
    try {
      // Sequentially add items to backend
      for (const item of localItems) {
        await API.post("/cart/add", {
          product_id: item.product_id,
          quantity: item.quantity
        });
      }
      // Clear local storage after successful sync
      localStorage.removeItem("vestyard_cart");
      // Re-fetch to get updated server state
      const response = await API.get("/cart");
      setCartData({ items: response.data || [] });
    } catch (error) {
      console.error("Error syncing local cart to server:", error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Calculate totals whenever cartData changes
  useEffect(() => {
    const quantity = cartData?.items?.reduce((acc, cur) => {
      return acc + Number(cur.quantity);
    }, 0);

    const totalAmt = cartData?.items?.reduce((acc, cur) => {
      // Handle structure difference: 
      // API: item.product.price
      // Local: item.product.price (if we saved it correctly)
      return acc + (Number(cur.quantity) * Number(cur.product?.price || 0));
    }, 0);

    setCartTotal(quantity);
    setCartSubtotal(totalAmt);
  }, [cartData]);

  const addItem = async (product, quantity) => {
    setIsLoading(true);
    try {
      if (isAuthenticated) {
        await API.post("/cart/add", { product_id: product.product_id, quantity });
        await fetchCart(); // Refresh from server
      } else {
        // Local Logic
        const currentCart = getLocalCart();
        const existingItemIndex = currentCart.items.findIndex(item => item.product_id === product.product_id);
        let newItems = [...currentCart.items];

        if (existingItemIndex >= 0) {
          newItems[existingItemIndex] = {
            ...newItems[existingItemIndex],
            quantity: newItems[existingItemIndex].quantity + quantity
          };
        } else {
          newItems.push({
            product_id: product.product_id,
            quantity: quantity,
            product: product
          });
        }
        setLocalCart({ items: newItems });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteItem = async (product_id) => {
    try {
      if (isAuthenticated) {
        await API.delete("/cart/delete", { data: { product_id } });
        await fetchCart();
      } else {
        const currentCart = getLocalCart();
        const newItems = currentCart.items.filter(item => item.product_id !== product_id);
        setLocalCart({ items: newItems });
      }
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const increment = async (product_id) => {
    try {
      if (isAuthenticated) {
        await API.put("/cart/increment", { product_id });
        await fetchCart();
      } else {
        const currentCart = getLocalCart();
        const newItems = currentCart.items.map(item => {
          if (item.product_id === product_id) {
            return { ...item, quantity: item.quantity + 1 };
          }
          return item;
        });
        setLocalCart({ items: newItems });
      }
    } catch (error) {
      console.error("Error incrementing item:", error);
    }
  };

  const decrement = async (product_id) => {
    try {
      if (isAuthenticated) {
        await API.put("/cart/decrement", { product_id });
        await fetchCart();
      } else {
        const currentCart = getLocalCart();
        const item = currentCart.items.find(i => i.product_id === product_id);
        if (item && item.quantity > 1) {
          const newItems = currentCart.items.map(i =>
            i.product_id === product_id ? { ...i, quantity: i.quantity - 1 } : i
          );
          setLocalCart({ items: newItems });
        } else {
          // Logic for remove if 1 or less
          const newItems = currentCart.items.filter(i => i.product_id !== product_id);
          setLocalCart({ items: newItems });
        }
      }
    } catch (error) {
      console.error("Error decrementing item:", error);
    }
  };

  return (
    <CartContext.Provider
      value={{
        isLoading,
        cartData,
        setCartData,
        addItem,
        deleteItem,
        increment,
        decrement,
        cartTotal,
        cartSubtotal,
        isAuthenticated
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export { CartProvider, useCart };
