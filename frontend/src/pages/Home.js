import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Star, Users, TrendingUp, Search } from 'lucide-react';
import { comicsAPI, ratingsAPI } from '../services/api';
import ComicCard from '../components/ComicCard';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [featuredComics, setFeaturedComics] = useState([]);
  const [topRatedComics, setTopRatedComics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadComics();
  }, []);

  const loadComics = async () => {
    try {
      setLoading(true);
      
      // Get recent comics
      const recentResponse = await comicsAPI.getComics({ limit: 6 });
      setFeaturedComics(recentResponse.data);

      // Get top rated comics (we'll simulate this by getting all comics and sorting)
      const allComicsResponse = await comicsAPI.getComics({ limit: 20 });
      const comicsWithRatings = await Promise.all(
        allComicsResponse.data.map(async (comic) => {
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

      // Sort by rating and take top 6
      const sortedComics = comicsWithRatings
        .filter(comic => comic.average_rating > 0)
        .sort((a, b) => b.average_rating - a.average_rating)
        .slice(0, 6);

      setTopRatedComics(sortedComics);
    } catch (error) {
      console.error('Error loading comics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/comics?search=${encodeURIComponent(searchTerm)}`;
    }
  };

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Discover Amazing Comics
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-primary-100">
            Rate, review, and explore your favorite manga, manhwa, and webtoons
          </p>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search comics, genres, or publishers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-6 py-4 pr-12 text-gray-900 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Search className="h-6 w-6" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">1000+</h3>
              <p className="text-gray-600">Comics Available</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">5000+</h3>
              <p className="text-gray-600">Active Users</p>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">10,000+</h3>
              <p className="text-gray-600">Reviews & Ratings</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Comics */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Featured Comics</h2>
            <Link to="/comics" className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredComics.map((comic) => (
              <ComicCard key={comic.comic_id} comic={comic} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated Comics */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Top Rated Comics</h2>
            <Link to="/comics?sort=rating" className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topRatedComics.map((comic) => (
              <ComicCard key={comic.comic_id} comic={comic} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Start Your Comic Journey?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of comic enthusiasts and discover your next favorite read
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Get Started
            </Link>
            <Link to="/comics" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors">
              Browse Comics
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

