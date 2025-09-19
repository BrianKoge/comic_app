import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, Star, Calendar, BookOpen } from 'lucide-react';
import { comicsAPI, genresAPI, publishersAPI, ratingsAPI, favoritesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ComicCard from '../components/ComicCard';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Comics = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [comics, setComics] = useState([]);
  const [genres, setGenres] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  
  // Filters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: searchParams.get('genre') || '',
    publisher: searchParams.get('publisher') || '',
    type: searchParams.get('type') || '',
    status: searchParams.get('status') || '',
    sort: searchParams.get('sort') || 'newest'
  });
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    hasMore: false
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadComics();
  }, [filters, pagination.page]);

  useEffect(() => {
    if (isAuthenticated() && user) {
      loadFavorites();
    }
  }, [isAuthenticated, user]);

  const loadInitialData = async () => {
    try {
      const [genresRes, publishersRes] = await Promise.all([
        genresAPI.getGenres(),
        publishersAPI.getPublishers()
      ]);
      setGenres(genresRes.data);
      setPublishers(publishersRes.data);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const loadComics = async () => {
    try {
      setLoading(true);
      
      const params = {
        skip: (pagination.page - 1) * pagination.limit,
        limit: pagination.limit,
        ...filters
      };

      const response = await comicsAPI.getComics(params);
      const comicsData = response.data;

      // Load ratings for each comic
      const comicsWithRatings = await Promise.all(
        comicsData.map(async (comic) => {
          try {
            const ratingResponse = await ratingsAPI.getRatingStats(comic.comic_id);
            return {
              ...comic,
              average_rating: ratingResponse.data.average_rating,
              total_ratings: ratingResponse.data.total_ratings
            };
          } catch (error) {
            return {
              ...comic,
              average_rating: 0,
              total_ratings: 0
            };
          }
        })
      );

      setComics(comicsWithRatings);
      setPagination(prev => ({
        ...prev,
        hasMore: comicsData.length === pagination.limit
      }));
    } catch (error) {
      console.error('Error loading comics:', error);
      toast.error('Failed to load comics');
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const response = await favoritesAPI.getUserFavorites(user.user_id);
      const favoriteIds = response.data.map(fav => fav.comic_id);
      setFavorites(favoriteIds);
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
    
    // Update URL params
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    handleFilterChange('search', filters.search);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      genre: '',
      publisher: '',
      type: '',
      status: '',
      sort: 'newest'
    });
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
    setSearchParams({});
  };

  const handleFavorite = async (comic) => {
    if (!isAuthenticated()) {
      toast.error('Please login to add favorites');
      return;
    }

    try {
      const isFavorited = favorites.includes(comic.comic_id);
      
      if (isFavorited) {
        await favoritesAPI.removeFavorite(user.user_id, comic.comic_id);
        setFavorites(prev => prev.filter(id => id !== comic.comic_id));
        toast.success('Removed from favorites');
      } else {
        await favoritesAPI.addFavorite({
          user_id: user.user_id,
          comic_id: comic.comic_id
        });
        setFavorites(prev => [...prev, comic.comic_id]);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error updating favorite:', error);
      toast.error('Failed to update favorite');
    }
  };

  const loadMore = () => {
    setPagination(prev => ({
      ...prev,
      page: prev.page + 1
    }));
  };

  if (loading && pagination.page === 1) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Browse Comics</h1>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search comics, genres, or publishers..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="input-field pl-10 pr-4"
            />
            <button
              type="submit"
              className="absolute inset-y-0 right-0 px-4 bg-primary-600 text-white rounded-r-lg hover:bg-primary-700 transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Genre Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
            <select
              value={filters.genre}
              onChange={(e) => handleFilterChange('genre', e.target.value)}
              className="input-field"
            >
              <option value="">All Genres</option>
              {genres.map(genre => (
                <option key={genre.genre_id} value={genre.genre_id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>

          {/* Publisher Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
            <select
              value={filters.publisher}
              onChange={(e) => handleFilterChange('publisher', e.target.value)}
              className="input-field"
            >
              <option value="">All Publishers</option>
              {publishers.map(publisher => (
                <option key={publisher.publisher_id} value={publisher.publisher_id}>
                  {publisher.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="input-field"
            >
              <option value="">All Types</option>
              <option value="Manga">Manga</option>
              <option value="Manhwa">Manhwa</option>
              <option value="Manhua">Manhua</option>
              <option value="Webtoon">Webtoon</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="hiatus">Hiatus</option>
            </select>
          </div>

          {/* Sort Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input-field"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="rating">Highest Rated</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>
        </div>

        {/* Clear Filters */}
        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={clearFilters}
            className="text-sm text-gray-600 hover:text-gray-800 underline"
          >
            Clear all filters
          </button>
          
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {comics.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No comics found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {comics.map((comic) => (
                <ComicCard
                  key={comic.comic_id}
                  comic={comic}
                  onFavorite={handleFavorite}
                  isFavorited={favorites.includes(comic.comic_id)}
                  showFavoriteButton={isAuthenticated()}
                />
              ))}
            </div>

            {/* Load More Button */}
            {pagination.hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Comics;

