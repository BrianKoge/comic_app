import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ 
  rating = 0, 
  maxRating = 5, 
  size = 'md', 
  interactive = false, 
  onRatingChange = null,
  showValue = false 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
    xl: 'h-8 w-8'
  };

  const handleStarClick = (starValue) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= maxRating; i++) {
      const isFilled = i <= rating;
      const isHalfFilled = i === Math.ceil(rating) && rating % 1 !== 0;
      
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => handleStarClick(i)}
          disabled={!interactive}
          className={`${sizeClasses[size]} ${
            interactive 
              ? 'hover:scale-110 transition-transform cursor-pointer' 
              : 'cursor-default'
          } ${
            isFilled 
              ? 'text-yellow-400 fill-current' 
              : isHalfFilled 
                ? 'text-yellow-400 fill-current opacity-50' 
                : 'text-gray-300'
          }`}
        >
          <Star className="w-full h-full" />
        </button>
      );
    }
    return stars;
  };

  return (
    <div className="flex items-center space-x-1">
      <div className="flex">
        {renderStars()}
      </div>
      {showValue && (
        <span className="ml-2 text-sm font-medium text-gray-700">
          {rating.toFixed(1)}/{maxRating}
        </span>
      )}
    </div>
  );
};

export default StarRating;

