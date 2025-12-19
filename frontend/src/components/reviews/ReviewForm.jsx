import React, { useState } from "react";
import { Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { reviewAPI } from "../services/api";

const ReviewForm = ({ productId, onReviewSubmitted }) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      error("Vui lòng đăng nhập để đánh giá");
      return;
    }
    if (rating === 0) {
      error("Vui lòng chọn số sao");
      return;
    }
    if (!comment.trim()) {
      error("Vui lòng nhập nhận xét");
      return;
    }

    setLoading(true);
    try {
      await reviewAPI.create({
        product: productId,
        rating,
        comment: comment.trim(),
      });

      success("Đã gửi đánh giá! Đánh giá sẽ được hiển thị sau khi duyệt.");

      setRating(0);
      setComment("");
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (err) {
      error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center">
        <p className="text-gray-600 mb-4">
          Vui lòng đăng nhập để đánh giá sản phẩm
        </p>
        <a href="/login" className="text-blue-600 hover:underline">
          Đăng nhập ngay
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border">
      <h3 className="text-xl font-semibold mb-4">Viết đánh giá của bạn</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Đánh giá của bạn
        </label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="focus:outline-none transition-transform hover:scale-110"
            >
              <Star
                size={32}
                className={`${
                  star <= (hoveredRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
        {rating > 0 && (
          <p className="text-sm text-gray-600 mt-1">
            {["Rất tệ", "Tệ", "Trung bình", "Tốt", "Tuyệt vời"][rating - 1]}
          </p>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Nhận xét</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows="4"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
      >
        {loading ? "Đang gửi..." : "Gửi đánh giá"}
      </button>
    </form>
  );
};

export default ReviewForm;
