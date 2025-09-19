import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, BookOpen, Star } from 'lucide-react';
import { favoritesAPI, comicsAPI, ratingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ComicCard from '../components/ComicCard';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Favorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [comics, setComics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      
      // Get user's favorites
      const favoritesRes = await favoritesAPI.getUserFavorites(user.user_id);
      setFavorites(favoritesRes.data);
      
      // Get comic details for each favorite
      const comicPromises = favoritesRes.data.map(async (favorite) => {
        try {
          const comicRes = await comicsAPI.getComic(favorite.comic_id);
          const comic = comicRes.data;
          
          // Get rating stats
          try {
            const ratingRes = await ratingsAPI.getRatingStats(comic.comic_id);
            return {
              ...comic,
              average_rating: ratingRes.data.average_rating,
              total_ratings: ratingRes.data.total_ratings
            };
          } catch (error) {
            return {
              ...comic,
              average_rating: 0,
              total_ratings: 0
            };
          }
        } catch (error) {
          console.error(`Error loading comic ${favorite.comic_id}:`, error);
          return null;
        }
      });
      
      const comicsData = await Promise.all(comicPromises);
      setComics(comicsData.filter(comic => comic !== null));
    } catch (error) {
      console.error('Error loading favorites:', error);
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (comicId) => {
    try {
      await favoritesAPI.removeFavorite(user.user_id, comicId);
      
      // Update local state
      setFavorites(prev => prev.filter(fav => fav.comic_id !== comicId));
      setComics(prev => prev.filter(comic => comic.comic_id !== comicId));
      
      toast.success('Removed from favorites');
    } catch (error) {
      console.error('Error removing favorite:', error);
      toast.error('Failed to remove from favorites');
    }
  };

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-red-100 p-3 rounded-full">
            <Heart className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Favorites</h1>
            <p className="text-gray-600">Comics you've added to your favorites</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>{comics.length} comics</span>
          </div>
        </div>
      </div>

      {/* Favorites List */}
      {comics.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
          <p className="text-gray-600 mb-6">
            Start exploring comics and add them to your favorites to see them here.
          </p>
          <Link to="/comics" className="btn-primary">
            Browse Comics
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {comics.map((comic) => (
            <div key={comic.comic_id} className="relative">
              <ComicCard 
                comic={comic} 
                onFavorite={() => handleRemoveFavorite(comic.comic_id)}
                isFavorited={true}
                showFavoriteButton={true}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;

