import { CardElement, Elements, ElementsConsumer } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useCart } from "pages/store/context/CartContext";
import { formatCurrency } from "pages/store/utils";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PulseLoader from "react-spinners/PulseLoader";
import OrderSummary from "./OrderSummary";
import PaystackBtn from "./PaystackBtn";

const PaymentForm = ({ previousStep, addressData, nextStep }) => {
  const { cartSubtotal, cartData, setCartData } = useCart();
  const [error, setError] = useState();
  const [isProcessing, setIsProcessing] = useState(false);
  const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUB_KEY);
  const navigate = useNavigate();

  const handleSubmit = async (e, elements, stripe) => {
    e.preventDefault();
    setError();
    if (!stripe || !elements) {
      return;
    }
    try {
      setIsProcessing(true);

      // Simulate Stripe payment success
      setTimeout(() => {
        setCartData({ ...cartData, items: [] });
        setIsProcessing(false);
        navigate("/cart/success", {
          state: {
            fromPaymentPage: true,
          },
        });
      }, 2000);

    } catch (error) {
      setIsProcessing(false);
      // throw error
    }
  };

  return (
    <div className="checkout-card">
      <h1 className="checkout-title">Checkout</h1>
      <OrderSummary />
      <h1 className="payment-section-title">Pay with Stripe</h1>
      <Elements stripe={stripePromise}>
        <ElementsConsumer>
          {({ stripe, elements }) => (
            <form onSubmit={(e) => handleSubmit(e, elements, stripe)}>
              <div className="stripe-card-element">
                <CardElement />
              </div>
              {error && <p className="error-text">{error.message}</p>}
              <div className="checkout-actions">
                <button className="checkout-btn checkout-btn-outline" onClick={previousStep} type="button">
                  Back
                </button>
                <button className="checkout-btn checkout-btn-primary" disabled={!stripe || isProcessing} type="submit">
                  {isProcessing || !stripe ? (
                    <PulseLoader size={10} color={"#ffffff"} />
                  ) : (
                    `Pay ${formatCurrency(cartSubtotal)}`
                  )}
                </button>
              </div>
            </form>
          )}
        </ElementsConsumer>
      </Elements>
      <PaystackBtn isProcessing={isProcessing} setIsProcessing={setIsProcessing} />
    </div>
  );
};

export default PaymentForm;
