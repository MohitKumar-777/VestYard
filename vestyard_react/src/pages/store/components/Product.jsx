import { useCart } from "pages/store/context/CartContext";
import { useState } from "react";
import { ShoppingCart } from "react-feather";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import { formatCurrency } from "../utils";
import "./Product.css";

const Product = ({ product }) => {
  const { addItem } = useCart();
  const [isLoading, setIsLoading] = useState(false);

  const addToCart = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await addItem(product, 1);
      toast.success("Added to cart");
    } catch (error) {
      console.log(error);
      toast.error("Error adding to cart");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      <div className="product-image-container">
        <img
          className="product-image"
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          decoding="async"
          title={product.name}
        />
      </div>
      <div className="product-body">
        <h2 className="product-title">
          {product.name}
        </h2>
        <p className="product-price">{formatCurrency(product.price)}</p>
        <button
          className="add-to-cart-btn"
          onClick={(e) => addToCart(e)}
          disabled={isLoading}
        >
          {isLoading ? (
            <ClipLoader
              cssOverride={{
                margin: "0 auto",
              }}
              color="#ffffff"
              size={20}
            />
          ) : (
            <>
              <ShoppingCart className="btn-icon" size={18} />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </Link>
  );
};

export default Product;
