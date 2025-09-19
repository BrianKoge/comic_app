import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, BookOpen, User, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { comicsAPI, reviewsAPI, ratingsAPI, favoritesAPI, API_BASE_URL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const ComicDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [comic, setComic] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratingStats, setRatingStats] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  
  const [reviewForm, setReviewForm] = useState({
    content: '',
    image: null
  });
  const [rating, setRating] = useState(0);

  useEffect(() => {
    loadComicData();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated() && user && comic) {
      loadUserData();
    }
  }, [isAuthenticated, user, comic]);

  const loadComicData = async () => {
    try {
      setLoading(true);
      
      const [comicRes, reviewsRes, ratingStatsRes] = await Promise.all([
        comicsAPI.getComic(id),
        reviewsAPI.getReviewsByComic(id),
        ratingsAPI.getRatingStats(id)
      ]);
      
      setComic(comicRes.data);
      setReviews(reviewsRes.data);
      setRatingStats(ratingStatsRes.data);
    } catch (error) {
      console.error('Error loading comic data:', error);
      toast.error('Failed to load comic details');
      navigate('/comics');
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    try {
      // Load user rating
      const ratingRes = await ratingsAPI.getUserRating(user.user_id, id);
      setUserRating(ratingRes.data.rating);
    } catch (error) {
      setUserRating(0);
    }

    try {
      // Check if favorited
      const favoriteRes = await favoritesAPI.getUserFavorites(user.user_id);
      const isFav = favoriteRes.data.some(fav => fav.comic_id === parseInt(id));
      setIsFavorited(isFav);
    } catch (error) {
      setIsFavorited(false);
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated()) {
      toast.error('Please login to add favorites');
      return;
    }

    try {
      if (isFavorited) {
        await favoritesAPI.removeFavorite(user.user_id, id);
        setIsFavorited(false);
        toast.success('Removed from favorites');
      } else {
        await favoritesAPI.addFavorite({
          user_id: user.user_id,
          comic_id: parseInt(id)
        });
        setIsFavorited(true);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error updating favorite:', error);
      toast.error('Failed to update favorite');
    }
  };

  const handleRating = async (newRating) => {
    if (!isAuthenticated()) {
      toast.error('Please login to rate comics');
      return;
    }

    try {
      await ratingsAPI.addRating({
        user_id: user.user_id,
        comic_id: parseInt(id),
        rating: newRating
      });
      
      setUserRating(newRating);
      setShowRatingModal(false);
      toast.success('Rating submitted!');
      
      // Reload rating stats
      const ratingStatsRes = await ratingsAPI.getRatingStats(id);
      setRatingStats(ratingStatsRes.data);
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('Failed to submit rating');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated()) {
      toast.error('Please login to write reviews');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('user_id', user.user_id);
      formData.append('comic_id', id);
      formData.append('content', reviewForm.content);
      if (reviewForm.image) {
        formData.append('image', reviewForm.image);
      }

      await reviewsAPI.createReview(formData);
      
      setReviewForm({ content: '', image: null });
      setShowReviewModal(false);
      toast.success('Review submitted!');
      
      // Reload reviews
      const reviewsRes = await reviewsAPI.getReviewsByComic(id);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await reviewsAPI.deleteReview(reviewId);
      toast.success('Review deleted');
      
      // Reload reviews
      const reviewsRes = await reviewsAPI.getReviewsByComic(id);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('Failed to delete review');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  if (!comic) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Comic not found</h2>
        <button onClick={() => navigate('/comics')} className="btn-primary">
          Back to Comics
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Comic Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Comic Image */}
          <div className="lg:col-span-1">
            <div className="aspect-w-3 aspect-h-4">
              {comic.image_url ? (
                <img
                  src={comic.image_url.startsWith('http') ? comic.image_url : `${API_BASE_URL}${comic.image_url}`}
                  alt={comic.title}
                  className="w-full h-96 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <BookOpen className="h-16 w-16 text-gray-400" />
                </div>
              )}
            </div>
          </div>

          {/* Comic Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{comic.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full">
                  {comic.type}
                </span>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full">
                  {comic.status}
                </span>
                {comic.publisher && (
                  <span>by {comic.publisher.name}</span>
                )}
              </div>
            </div>

            {/* Rating */}
            {ratingStats && ratingStats.total_ratings > 0 && (
              <div className="flex items-center space-x-4">
                <StarRating rating={ratingStats.average_rating} size="lg" showValue />
                <span className="text-gray-600">
                  ({ratingStats.total_ratings} ratings)
                </span>
              </div>
            )}

            {/* User Rating */}
            {isAuthenticated() && (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">Your Rating:</span>
                <StarRating 
                  rating={userRating} 
                  interactive 
                  onRatingChange={setRating}
                  size="md"
                />
                {userRating === 0 ? (
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Rate this comic
                  </button>
                ) : (
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="text-sm text-gray-600 hover:text-gray-700"
                  >
                    Change rating
                  </button>
                )}
              </div>
            )}

            {/* Description */}
            {comic.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 leading-relaxed">{comic.description}</p>
              </div>
            )}

            {/* Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-900">Release Date</h4>
                <p className="text-gray-600">{formatDate(comic.release_date)}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Created</h4>
                <p className="text-gray-600">{formatDate(comic.created_at)}</p>
              </div>
            </div>

            {/* Genres */}
            {comic.genres && comic.genres.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Genres</h4>
                <div className="flex flex-wrap gap-2">
                  {comic.genres.map((genre) => (
                    <span
                      key={genre.genre_id}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={handleFavorite}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  isFavorited
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
                <span>{isFavorited ? 'Favorited' : 'Add to Favorites'}</span>
              </button>
              
              {isAuthenticated() && (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Write Review</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Reviews ({reviews.length})</h2>
          {isAuthenticated() && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Write Review</span>
            </button>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No reviews yet. Be the first to review this comic!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.review_id} className="border-b border-gray-200 pb-6 last:border-b-0">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">User {review.user_id}</h4>
                      <p className="text-sm text-gray-600">{formatDate(review.created_at)}</p>
                    </div>
                  </div>
                  
                  {isAuthenticated() && (user.user_id === review.user_id || user.role === 'admin') && (
                    <button
                      onClick={() => handleDeleteReview(review.review_id)}
                      className="text-red-600 hover:text-red-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <p className="text-gray-700 leading-relaxed">{review.content}</p>
                
                {review.image_url && (
                  <img
                    src={review.image_url.startsWith('http') ? review.image_url : `${API_BASE_URL}${review.image_url}`}
                    alt="Review image"
                    className="mt-3 max-w-xs rounded-lg"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      <Modal
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        title="Rate this Comic"
      >
        <div className="space-y-4">
          <p className="text-gray-600">How would you rate this comic?</p>
          <StarRating 
            rating={rating} 
            interactive 
            onRatingChange={setRating}
            size="lg"
            showValue
          />
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowRatingModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={() => handleRating(rating)}
              disabled={rating === 0}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Rating
            </button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title="Write a Review"
        size="lg"
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Review
            </label>
            <textarea
              value={reviewForm.content}
              onChange={(e) => setReviewForm(prev => ({ ...prev, content: e.target.value }))}
              rows={4}
              className="input-field"
              placeholder="Share your thoughts about this comic..."
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setReviewForm(prev => ({ ...prev, image: e.target.files[0] }))}
              className="input-field"
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ComicDetail;
