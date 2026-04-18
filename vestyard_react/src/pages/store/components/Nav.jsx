import { useCart } from "pages/store/context/CartContext";
import { ShoppingCart } from "react-feather";
import { Link } from "react-router-dom";
import "./Nav.css";

const Nav = () => {
  const { cartTotal } = useCart();

  return (
    <nav className="nav-container">
      <Link to="/" className="nav-brand">
        <h1>PERN Store</h1>
      </Link>
      <ul className="nav-links">
        <li>
          <Link to="/cart">
            <button className="nav-btn">
              <span className="nav-btn-text">Cart</span>
              <ShoppingCart className="nav-icon" size={20} />
              <span className="badge">
                {cartTotal}
              </span>
            </button>
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Nav;
