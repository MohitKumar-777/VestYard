import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

const PaymentForm = ({ next }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullname: "",
      email: "",
      username: "",
      address: "",
      country: "",
      city: "",
      state: "",
    },
  });

  return (
    <div className="checkout-card">
      <h1 className="checkout-title">Address Details</h1>
      <form
        className="checkout-form"
        onSubmit={handleSubmit((data) => next(data))}
      >
        <label className="checkout-label">
          <span>Fullname</span>
          <input
            type="text"
            className="checkout-input"
            name="fullname"
            {...register("fullname", { required: "Required" })}
          />
          {errors.fullname && <p className="error-text">{errors.fullname.message}</p>}
        </label>
        <label className="checkout-label">
          <span>Email</span>
          <input
            className="checkout-input"
            type="text"
            name="email"
            {...register("email", { required: "Required" })}
          />
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </label>
        <label className="checkout-label">
          <span>Address</span>
          <input
            className="checkout-input"
            type="text"
            name="address"
            {...register("address", { required: "Required" })}
          />
          {errors.address && <p className="error-text">{errors.address.message}</p>}
        </label>
        <label className="checkout-label">
          <span>Country</span>
          <input
            className="checkout-input"
            type="text"
            name="country"
            {...register("country", { required: "Required" })}
          />
          {errors.country && <p className="error-text">{errors.country.message}</p>}
        </label>
        <label className="checkout-label">
          <span>State/Region</span>
          <input
            className="checkout-input"
            type="text"
            name="state"
            {...register("state", { required: "Required" })}
          />
          {errors.state && <p className="error-text">{errors.state.message}</p>}
        </label>
        <label className="checkout-label">
          <span>City</span>
          <input
            className="checkout-input"
            type="text"
            name="city"
            {...register("city", { required: "Required" })}
          />
          {errors.city && <p className="error-text">{errors.city.message}</p>}
        </label>
        <div className="checkout-actions">
          <Link to="/cart" className="checkout-btn checkout-btn-outline">
            Back to cart
          </Link>
          <button type="submit" className="checkout-btn checkout-btn-primary">
            Proceed
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;
