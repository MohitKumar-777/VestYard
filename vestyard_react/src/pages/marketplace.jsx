// App.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './marketplace.css';
import ThemeSwitch from './components/ThemeSwitch';
import { ThemeProvider } from './components/ThemeContext';

function Marketplace() {
  const navigate = useNavigate();
  const [currentDashboard, setCurrentDashboard] = useState('op'); // 'op' or 'in'
  const products = [1, 2, 3, 4, 5, 6];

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
                <h3 className="featured-title">Featured Products</h3>
                <span className="featured-count">6 products found</span>
              </div>
              <div className="products-grid">
                {products.map((product) => (
                  <div key={product} className="product-card">
                    <div className="product-image-placeholder"></div>
                  </div>
                ))}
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
}

export default Marketplace;