import { useState } from "react";
import toast from "react-hot-toast";
import ReactStars from "react-rating-stars-component";
import { useNavigate } from "react-router-dom";
import { useReview } from "../context/ReviewContext";
import "./Modal.css";

const ReviewModal = ({ product_id, reviews }) => {
  // Assuming guest reviews or simplified review logic without user context
  const reviewExist = false;
  const [rating, setRating] = useState(1);
  const [content, setContent] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { addReview } = useReview();

  const handleAddReview = () => {
    addReview(product_id, rating, content)
      .then(() => {
        toast.success("Review added successfully");
        setRating(1);
        setContent("");
        toggleModal(); // Close modal instead of refreshing whole page? or navigate(0) if preferred. Keeping navigate(0) matches old behavior mostly but toggle is better UI.
        // navigate(0); // Removing specific reload to be smoother, context updates state.
      })
      .catch((error) => {
        toast.error("Error adding review");
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAddReview();
  };

  const toggleModal = () => {
    setRating(1);
    setContent("");
    setIsOpen(!isOpen);
  };

  return (
    <>
      <div>
        <button className="modal-btn modal-btn-primary" onClick={toggleModal}>
          Add Review
        </button>
      </div>
      {isOpen && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">Add Review</div>
            <div className="modal-body">
              <form>
                <label className="modal-label">
                  <span className="modal-label-text">Rating</span>
                  <ReactStars
                    count={5}
                    size={24}
                    value={rating}
                    onChange={(newRating) => setRating(newRating)}
                    activeColor="#ffd700"
                  />
                </label>
                <label className="modal-label">
                  <span className="modal-label-text">Content</span>
                  <textarea
                    className="modal-textarea"
                    name="content"
                    rows="3"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What do you think about this product?"
                  />
                  {content.trim().length < 10 && (
                    <p className="modal-helper-text">
                      Content must have more than 10 characters
                    </p>
                  )}
                </label>
              </form>
            </div>
            <div className="modal-footer">
              <button className="modal-btn modal-btn-outline" onClick={toggleModal}>
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="modal-btn modal-btn-primary"
                disabled={content.trim().length < 10}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ReviewModal;
