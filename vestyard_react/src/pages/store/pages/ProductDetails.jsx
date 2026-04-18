import { useCart } from "pages/store/context/CartContext";
import { useProduct } from "pages/store/context/ProductContext";
import { formatCurrency } from "pages/store/utils";
import Layout from "pages/store/layout/Layout";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ReactStars from "react-rating-stars-component";
import { useNavigate, useParams } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import "./ProductDetails.css";

const ProductDetails = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { getProduct } = useProduct();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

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

  useEffect(() => {
    async function fetchData() {
      setIsFetching(true);
      try {
        const productData = await getProduct(slug);
        setProduct(productData);
      } catch (error) {
        return navigate("/404", {
          replace: true,
        });
      } finally {
        setIsFetching(false);
      }
    }
    fetchData();
  }, [slug]);

  return (
    <Layout loading={isFetching} title={product?.name}>
      <section className="product-details-section">
        <div className="product-details-container">
          <div className="product-details-wrapper">
            <img
              decoding="async"
              loading="lazy"
              src={product?.image_url}
              alt={product?.name}
              className="product-details-image"
            />
            <div className="product-details-content">
              <h1 className="product-details-title">{product?.name}</h1>
              <div className="product-details-rating">
                <span className="rating-wrapper">
                  <ReactStars
                    count={5}
                    size={24}
                    edit={false}
                    value={+product?.avg_rating}
                    activeColor="#ffd700"
                  />
                  <span className="rating-count">
                    {+product?.count > 0 ? `${+product.count} Ratings` : "No ratings available"}
                  </span>
                </span>
              </div>
              <p className="product-details-description">
                {product?.description}
              </p>
              <div className="product-details-actions">
                <span className="product-details-price">
                  {formatCurrency(product?.price)}
                </span>
                <button
                  className="product-details-btn"
                  onClick={(e) => addToCart(e)}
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
                    "Add to Cart"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ProductDetails;
