import Layout from "pages/store/layout/Layout";
import { useEffect } from "react";
import { CheckCircle } from "react-feather";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Confirmation.css";

const Confirmation = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state?.fromPaymentPage) {
      return navigate("/");
    }
  }, [state]);

  return (
    <Layout>
      <section className="confirmation-container">
        <div className="confirmation-content">
          <div className="confirmation-icon">
            <CheckCircle color="green" size={100} />
          </div>
          <div className="space-y-2">
            <h1 className="confirmation-title">Order Confirmed</h1>
            <p className="confirmation-text">Thank you for your purchase!</p>
            <div className="confirmation-actions">
              <Link to="/products" className="confirmation-btn confirmation-btn-outline">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Confirmation;
