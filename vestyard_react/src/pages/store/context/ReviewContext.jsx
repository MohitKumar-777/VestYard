import { createContext, useContext, useState } from "react";
import axios from "axios";

const ReviewContext = createContext();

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

const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getReviews = async (product_id) => {
    try {
      setIsLoading(true);
      // user_id might be needed if looking for specific user reviews, but usually public
      const response = await API.get("/reviews", { params: { product_id } });
      setReviews(response.data || []);
      return response.data;
    } catch (error) {
      console.error("Error fetching reviews:", error);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const addReview = async (product_id, rating, content) => {
    try {
      // user_id attached by backend or middleware
      await API.post("/reviews", { product_id, rating, content });
      // Refresh reviews
      await getReviews(product_id);
      return true;
    } catch (error) {
      console.error("Error adding review:", error);
      throw error;
    }
  };

  return (
    <ReviewContext.Provider value={{ reviews, setReviews, getReviews, addReview, isLoading }}>
      {children}
    </ReviewContext.Provider>
  );
};

const useReview = () => {
  const context = useContext(ReviewContext);

  if (context === undefined) {
    throw new Error("useReview must be used within ReviewProvider");
  }
  return context;
};

export { ReviewProvider, useReview };
