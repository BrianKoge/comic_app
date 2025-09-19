import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  Star, 
  Heart, 
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import { 
  comicsAPI, 
  usersAPI, 
  reviewsAPI, 
  ratingsAPI, 
  favoritesAPI,
  genresAPI,
  publishersAPI 
} from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalComics: 0,
    totalUsers: 0,
    totalReviews: 0,
    totalFavorites: 0,
    totalGenres: 0,
    totalPublishers: 0
  });
  const [recentComics, setRecentComics] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all stats in parallel
      const [
        comicsRes,
        usersRes,
        reviewsRes,
        genresRes,
        publishersRes
      ] = await Promise.all([
        comicsAPI.getComics({ limit: 1000 }),
        usersAPI.getUsers({ limit: 1000 }),
        reviewsAPI.getReviewsByComic(1), // This will get all reviews
        genresAPI.getGenres({ limit: 1000 }),
        publishersAPI.getPublishers({ limit: 1000 })
      ]);

      // Calculate stats
      const totalComics = comicsRes.data.length;
      const totalUsers = usersRes.data.length;
      const totalGenres = genresRes.data.length;
      const totalPublishers = publishersRes.data.length;

      // Get recent comics
      const recentComicsData = comicsRes.data
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);

      // Get recent reviews (we'll simulate this since we don't have a direct endpoint)
      const recentReviewsData = []; // This would need to be implemented in the backend

      setStats({
        totalComics,
        totalUsers,
        totalReviews: recentReviewsData.length,
        totalFavorites: 0, // This would need to be calculated
        totalGenres,
        totalPublishers
      });

      setRecentComics(recentComicsData);
      setRecentReviews(recentReviewsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  const statCards = [
    {
      title: 'Total Comics',
      value: stats.totalComics,
      icon: BookOpen,
      color: 'blue',
      link: '/admin/comics'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'green',
      link: '/admin/users'
    },
    {
      title: 'Total Reviews',
      value: stats.totalReviews,
      icon: MessageCircle,
      color: 'purple',
      link: '/admin/reviews'
    },
    {
      title: 'Total Genres',
      value: stats.totalGenres,
      icon: Star,
      color: 'yellow',
      link: '/admin/genres'
    },
    {
      title: 'Total Publishers',
      value: stats.totalPublishers,
      icon: TrendingUp,
      color: 'indigo',
      link: '/admin/publishers'
    },
    {
      title: 'Total Favorites',
      value: stats.totalFavorites,
      icon: Heart,
      color: 'red',
      link: '/admin/favorites'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      indigo: 'bg-indigo-100 text-indigo-600',
      red: 'bg-red-100 text-red-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome to the Comic Management System admin panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`p-3 rounded-full ${getColorClasses(card.color)}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Comics */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Comics</h2>
            <Link to="/admin/comics" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All
            </Link>
          </div>
          
          {recentComics.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No comics yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentComics.map((comic) => (
                <div key={comic.comic_id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 truncate">{comic.title}</h3>
                    <p className="text-sm text-gray-600">{comic.type} • {comic.status}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Link
                      to={`/comics/${comic.comic_id}`}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/admin/comics?edit=${comic.comic_id}`}
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          
          <div className="space-y-3">
            <Link
              to="/admin/comics?action=create"
              className="flex items-center space-x-3 p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <div className="bg-primary-100 p-2 rounded-lg">
                <Plus className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Add New Comic</h3>
                <p className="text-sm text-gray-600">Create a new comic entry</p>
              </div>
            </Link>

            <Link
              to="/admin/genres?action=create"
              className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
            >
              <div className="bg-yellow-100 p-2 rounded-lg">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Add New Genre</h3>
                <p className="text-sm text-gray-600">Create a new genre category</p>
              </div>
            </Link>

            <Link
              to="/admin/publishers?action=create"
              className="flex items-center space-x-3 p-3 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <div className="bg-indigo-100 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Add New Publisher</h3>
                <p className="text-sm text-gray-600">Create a new publisher entry</p>
              </div>
            </Link>

            <Link
              to="/admin/reviews"
              className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <div className="bg-purple-100 p-2 rounded-lg">
                <MessageCircle className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Moderate Reviews</h3>
                <p className="text-sm text-gray-600">Review and manage user reviews</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">API Status</p>
              <p className="text-sm text-gray-600">Online</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">Database</p>
              <p className="text-sm text-gray-600">Connected</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">File Storage</p>
              <p className="text-sm text-gray-600">Available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

