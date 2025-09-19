import React, { useState, useEffect } from 'react';
import { Trash2, MessageCircle, User, Calendar, Search, Eye } from 'lucide-react';
import { reviewsAPI, comicsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [comics, setComics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedComic, setSelectedComic] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load comics first
      const comicsRes = await comicsAPI.getComics({ limit: 1000 });
      setComics(comicsRes.data);
      
      // Load reviews for all comics
      const allReviews = [];
      for (const comic of comicsRes.data) {
        try {
          const reviewsRes = await reviewsAPI.getReviewsByComic(comic.comic_id);
          const reviewsWithComic = reviewsRes.data.map(review => ({
            ...review,
            comic_title: comic.title,
            comic_id: comic.comic_id
          }));
          allReviews.push(...reviewsWithComic);
        } catch (error) {
          console.error(`Error loading reviews for comic ${comic.comic_id}:`, error);
        }
      }
      
      setReviews(allReviews);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await reviewsAPI.deleteReview(reviewId);
      toast.success('Review deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('Failed to delete review');
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = review.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.comic_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesComic = !selectedComic || review.comic_id.toString() === selectedComic;
    
    return matchesSearch && matchesComic;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Reviews</h1>
            <p className="text-gray-600">Moderate and manage user reviews</p>
          </div>
          <div className="text-sm text-gray-600">
            Total Reviews: {reviews.length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search reviews or comics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Comic Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Comic</label>
            <select
              value={selectedComic}
              onChange={(e) => setSelectedComic(e.target.value)}
              className="input-field"
            >
              <option value="">All Comics</option>
              {comics.map(comic => (
                <option key={comic.comic_id} value={comic.comic_id}>
                  {comic.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {filteredReviews.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredReviews.map((review) => (
              <div key={review.review_id} className="border-b border-gray-200 pb-6 last:border-b-0">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">User {review.user_id}</h3>
                      <p className="text-sm text-gray-600">Review for: {review.comic_title}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {formatDate(review.created_at)}
                    </span>
                    <button
                      onClick={() => handleDeleteReview(review.review_id)}
                      className="text-red-600 hover:text-red-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="ml-11">
                  <p className="text-gray-700 leading-relaxed mb-3">{review.content}</p>
                  
                  {review.image_url && (
                    <img
                      src={review.image_url}
                      alt="Review image"
                      className="max-w-xs rounded-lg mb-3"
                    />
                  )}
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Created: {formatDate(review.created_at)}</span>
                    </div>
                    {review.updated_at !== review.created_at && (
                      <div className="flex items-center space-x-1">
                        <span>Updated: {formatDate(review.updated_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;
