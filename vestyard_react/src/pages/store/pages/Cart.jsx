import CartItem from "pages/store/components/CartItem";
import { useCart } from "pages/store/context/CartContext";
import { formatCurrency } from "pages/store/utils";
import Layout from "pages/store/layout/Layout";
import { ShoppingCart } from "react-feather";
import { Link } from "react-router-dom";
import "./Cart.css";

const Cart = () => {
  const { cartData, isLoading, cartSubtotal } = useCart();

  if (cartData?.items?.length === 0) {
    return (
      <Layout title="Cart" loading={isLoading}>
        <h1 className="cart-title">Shopping Cart</h1>
        <div className="cart-empty">
          <ShoppingCart size={150} />
          <p className="cart-empty-text">Cart is empty</p>
          <Link to="/" className="cart-btn cart-btn-primary">
            Continue shopping
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout loading={isLoading || cartData === undefined}>
      <h1 className="cart-title">Shopping Cart</h1>
      <div className="cart-table-container">
        <table className="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Amount</th>
              <th>Quantity</th>
              <th>Total</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {cartData?.items?.map((item) => {
              return (
                <tr key={item.product_id}>
                  <CartItem item={item} />
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="cart-footer">
          <div className="cart-total">Total: {formatCurrency(cartSubtotal)}</div>
          <Link
            to={"/cart/checkout"}
            state={{
              fromCartPage: true,
            }}
            className="cart-btn cart-btn-primary"
          >
            Checkout
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
