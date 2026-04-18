import Spinner from "pages/store/components/Spinner";
import { Helmet } from "react-helmet-async";
import ThemeSwitch from "../../components/ThemeSwitch";
import { ThemeProvider } from "../../components/ThemeContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
// Import ProductList.css to ensure header/dock styles are available globally for the store layout
import "pages/store/pages/ProductList.css";
import "./Layout.css";

const Layout = ({ children, title, loading }) => {
  const navigate = useNavigate();
  const [currentDashboard, setCurrentDashboard] = useState('op');

  const handleGridClick = () => {
    if (currentDashboard === 'op') {
      setCurrentDashboard('in');
      navigate('/dashboard-in');
    } else {
      setCurrentDashboard('op');
      navigate('/dashboard-op');
    }
  };

  return (
    <ThemeProvider>
      <div className="layout-wrapper">
        <Helmet>
          <meta charSet="utf-8" />
          <title>{title ?? "Home"} | VestYard Store </title>
        </Helmet>

        {/* VestYard Header */}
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

        {loading ? (
          <Spinner size={100} loading />
        ) : (
          <div className="main-content">
            <main className="main-inner">{children}</main>
          </div>
        )}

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
                onClick={() => navigate(item.path)}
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

export default Layout;
