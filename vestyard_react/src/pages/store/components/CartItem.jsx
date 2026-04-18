import { useCart } from "pages/store/context/CartContext";
import { formatCurrency } from "pages/store/utils";

const CartItem = ({ item }) => {
  const { decrement, increment, deleteItem } = useCart();

  const increase = () => {
    increment(item.product_id);
  };
  const decrease = () => {
    decrement(item.product_id);
  };
  return (
    <>
      <td>{item.name}</td>
      <td>{formatCurrency(item.price)}</td>
      <td>
        <div className="quantity-controls">
          <button
            className="cart-btn cart-btn-outline"
            disabled={item.quantity === 1}
            onClick={() => decrease()}
          >
            -
          </button>
          <span>{item.quantity}</span>
          <button className="cart-btn cart-btn-outline" onClick={() => increase()}>
            +
          </button>
        </div>
      </td>
      <td>{formatCurrency(item.subtotal)}</td>
      <td>
        <button className="cart-btn cart-btn-link" onClick={() => deleteItem(item.product_id)}>
          <span>X</span>
        </button>
      </td>
    </>
  );
};

export default CartItem;
