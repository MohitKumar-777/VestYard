import { format, parseISO } from "date-fns";
import ReactStars from "react-rating-stars-component";
import "./Review.css";

const ReviewCard = ({ reviews }) => {
  if (reviews.length === 0) {
    return (
      <div>
        <p>No reviews yet</p>
      </div>
    );
  }
  return (
    <>
      {reviews.map((review) => (
        <div
          className="review-card"
          key={review.id}
        >
          <div>
            <ReactStars
              count={5}
              size={24}
              edit={false}
              value={review.rating}
              activeColor="#ffd700"
            />
            <p className="review-content">{review.content}</p>
            <p className="review-date">{`${format(
              parseISO(review.date),
              "dd-MM-yy"
            )} by ${review.name}`}</p>
          </div>
        </div>
      ))}
    </>
  );
};

export default ReviewCard;
