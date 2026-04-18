import { useCart } from "pages/store/context/CartContext";
import toast from "react-hot-toast";
import { usePaystackPayment } from "react-paystack";
import { useNavigate } from "react-router-dom";

const PaystackBtn = ({ isProcessing, setIsProcessing }) => {
  const { cartSubtotal, cartData, setCartData } = useCart();
  const navigate = useNavigate();

  const onSuccess = (data) => {
    // Simulate order creation
    setCartData({ ...cartData, items: [] });
    setIsProcessing(false);
    navigate("/cart/success", {
      state: {
        fromPaymentPage: true,
      },
    });
  };

  const onClose = () => {
    toast.error("Payment cancelled");
    setIsProcessing(false);
  };

  const config = {
    email: "guest@example.com", // Default email for guest checkout
    amount: (cartSubtotal * 100).toFixed(2),
    publicKey: process.env.REACT_APP_PAYSTACK_PUB_KEY,
  };

  const initializePayment = usePaystackPayment(config);
  return (
    <button
      disabled={isProcessing}
      className="paystack-btn"
      onClick={() => {
        setIsProcessing(true);
        initializePayment(onSuccess, onClose);
      }}
    >
      {isProcessing ? "Processing..." : "Pay with Paystack"}
    </button>
  );
};

export default PaystackBtn;
