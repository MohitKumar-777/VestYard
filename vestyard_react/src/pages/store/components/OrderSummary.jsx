import { useCart } from "pages/store/context/CartContext";
import { formatCurrency } from "pages/store/utils";

const OrderSummary = () => {
  const { cartData, cartSubtotal } = useCart();
  return (
    <div className="order-summary-container">
      <h1 className="order-summary-title">Order Summary</h1>
      {cartData?.items.map((item) => (
        <div key={item.product_id} className="order-summary-item">
          <div className="flex flex-col space-y-1">
            <span className="font-semibold">{item.name}</span>
            <span>{formatCurrency(item.price)} x {item.quantity}</span>
          </div>
          <span>{formatCurrency(item.price * item.quantity)}</span>
        </div>
      ))}
      <div className="order-summary-total">
        <span>Total:</span>
        <span>{formatCurrency(cartSubtotal)}</span>
      </div>
    </div>
  );
};

export default OrderSummary;
