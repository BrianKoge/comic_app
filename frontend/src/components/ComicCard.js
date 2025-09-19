import React from 'react';
import { API_BASE_URL } from '../services/api';
import { Link } from 'react-router-dom';
import { Star, Calendar, BookOpen, Heart } from 'lucide-react';

const ComicCard = ({ comic, onFavorite, isFavorited = false, showFavoriteButton = true }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'ongoing':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'hiatus':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="card-hover group">
      <div className="relative">
        {/* Comic Image */}
        <div className="aspect-w-3 aspect-h-4 mb-4 overflow-hidden rounded-lg">
          {comic.image_url ? (
            <img
              src={comic.image_url.startsWith('http') ? comic.image_url : `${API_BASE_URL}${comic.image_url}`}
              alt={comic.title}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-gray-400" />
            </div>
          )}
        </div>

        {/* Favorite Button */}
        {showFavoriteButton && (
          <button
            onClick={() => onFavorite && onFavorite(comic)}
            className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
              isFavorited
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-gray-600 hover:bg-red-500 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 left-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(comic.status)}`}>
            {comic.status || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Comic Info */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {comic.title}
        </h3>
        
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <BookOpen className="h-4 w-4" />
            <span>{comic.type || 'Manga'}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(comic.release_date)}</span>
          </div>
        </div>

        {/* Publisher */}
        {comic.publisher && (
          <p className="text-sm text-gray-600">
            by {comic.publisher.name}
          </p>
        )}

        {/* Genres */}
        {comic.genres && comic.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {comic.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.genre_id}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
              >
                {genre.name}
              </span>
            ))}
            {comic.genres.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                +{comic.genres.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Rating */}
        {comic.average_rating && (
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium text-gray-900">
              {comic.average_rating.toFixed(1)}
            </span>
            <span className="text-sm text-gray-600">
              ({comic.total_ratings} ratings)
            </span>
          </div>
        )}

        {/* Description */}
        {comic.description && (
          <p className="text-sm text-gray-600 line-clamp-3">
            {comic.description}
          </p>
        )}
      </div>

      {/* Action Button */}
      <div className="mt-4">
        <Link
          to={`/comics/${comic.comic_id}`}
          className="block w-full text-center btn-primary"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default ComicCard;

