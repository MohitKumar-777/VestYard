import AddressForm from "pages/store/components/AddressForm";
import PaymentForm from "pages/store/components/PaymentForm";
import { useCart } from "pages/store/context/CartContext";
import Layout from "pages/store/layout/Layout";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import "./Checkout.css";

const Checkout = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [addressData, setAddressData] = useState();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { cartData } = useCart();

  useEffect(() => {
    if (!state?.fromCartPage) {
      return navigate("/cart");
    }

    if (cartData.items.length === 0) {
      return navigate("/cart");
    }
  }, [cartData, navigate, state]);

  const nextStep = () => setActiveStep((prevStep) => setActiveStep(prevStep + 1));
  const previousStep = () => setActiveStep((prevStep) => setActiveStep(prevStep - 1));

  const next = (data) => {
    setAddressData(data);
    nextStep();
  };
  return (
    <Layout>
      <div className="checkout-container">
        {activeStep === 0 ? (
          <AddressForm next={next} />
        ) : (
          <PaymentForm nextStep={nextStep} previousStep={previousStep} addressData={addressData} />
        )}
      </div>
    </Layout>
  );
};

export default Checkout;
