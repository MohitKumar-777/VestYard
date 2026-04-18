import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Product from "../components/Product";
import Spinner from "../components/Spinner";
import { useProduct } from "../context/ProductContext";
import ThemeSwitch from "../../components/ThemeSwitch";
import { ThemeProvider } from "../../components/ThemeContext";
import "./ProductList.css";

const ProductList = () => {
  const { products, setPage } = useProduct();
  const navigate = useNavigate();
  const [currentDashboard, setCurrentDashboard] = useState('op'); // 'op' or 'in'

  // Mock pagination data since Windmill handled it internally before
  // Assuming totalResults=20, resultsPerPage=12 based on previous code
  const totalPages = Math.ceil(20 / 12);
  const currentPage = 1; // This should ideally come from context or state if we want to show active state

  const handleChange = (page) => {
    setPage(page);
    window.scrollTo({ behavior: "smooth", top: 0 });
  };

  const handleGridClick = () => {
    console.log('Grid button clicked, current dashboard:', currentDashboard);
    if (currentDashboard === 'op') {
      setCurrentDashboard('in');
      console.log('Navigating to dashboard-in');
      navigate('/dashboard-in');
    } else {
      setCurrentDashboard('op');
      console.log('Navigating to dashboard-op');
      navigate('/dashboard-op');
    }
  };

  if (!products) {
    return (
      <div className="app" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Spinner size={100} loading />
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="app">
        {/* Header */}
        <header className="home-header">
          <div className="logo">Vestyard</div>
          <nav>
            <a href="#about">About</a>
            <a href="#contact">Contact Us</a>
          </nav>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>

        <button className="cart-floating-btn" onClick={() => navigate('cart')}>
          Go to Cart
        </button>

        <div className="marketplace-content">
          <nav className="sidebar">
            <ul className="categories">
              <li className="category active">
                <span className="icon"></span> All Products
              </li>
              <li className="category">
                <span className="icon"></span> Popular
              </li>
              <li className="category">
                <span className="icon"></span> Movable
              </li>
              <li className="category">
                <span className="icon"></span> Stationary
              </li>
              <li className="category">
                <span className="icon"></span> Licensings & Compliances
              </li>
            </ul>
          </nav>

          <main className="main">
            <section className="hero">
              <div className="hero-bg"></div>
              <div className="hero-content">
                <h1 className="hero-title">Discover The Right</h1>
                <h2 className="hero-subtitle">Products You Need!</h2>
                <p className="hero-description">Shop from the options to make your business end-to-end complete!</p>
                <div className="hero-buttons">
                  <button className="btn btn-primary">Shop Now</button>
                  <button className="btn btn-secondary">View Deals</button>
                </div>
              </div>
            </section>

            <section className="featured">
              <div className="featured-header">
                <h3 className="featured-title">Available Products</h3>
                <span className="featured-count">{products.length} products found</span>
              </div>

              <div className="products-grid">
                {products?.map((prod) => (
                  <div key={prod.product_id} className="product-card">
                    {/* Used wrapped Product component, but Product component has its own card styles. 
                         We adjusted CSS to accommodate. */}
                    <Product product={prod} />
                  </div>
                ))}
              </div>

              <div className="pagination-container">
                <button
                  className="pagination-btn"
                  onClick={() => handleChange(1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => handleChange(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="pagination-btn"
                  onClick={() => handleChange(2)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </section>
          </main>
        </div>


        {/* Sticky Dock */}
        <div className="dock-container">
          <div className="dock">
            {[
              { label: 'Home', path: '/home' },
              { label: 'Listing', path: '/listing' },
              { label: 'Consultation', path: '/consultation' },
              { label: 'Chat', path: '/chat' }
            ].map((item) => (
              <button
                key={item.label}
                className="dock-button"
                onClick={() => {
                  console.log('Dock button clicked:', item.label, 'navigating to:', item.path);
                  navigate(item.path);
                }}
              >
                {item.label}
              </button>
            ))}
            <div className="dock-divider"></div>
            <button className="dock-grid-button" onClick={handleGridClick}>
              <div className="grid-container">
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default ProductList;
