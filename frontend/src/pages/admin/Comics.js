import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Search, 
  Filter,
  BookOpen,
  Calendar,
  Star
} from 'lucide-react';
import { comicsAPI, genresAPI, publishersAPI, ratingsAPI } from '../../services/api';
import ComicCard from '../../components/ComicCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';

const AdminComics = () => {
  const [comics, setComics] = useState([]);
  const [genres, setGenres] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingComic, setEditingComic] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    genre: '',
    publisher: '',
    status: '',
    type: ''
  });

  const [comicForm, setComicForm] = useState({
    title: '',
    type: 'Manga',
    status: 'ongoing',
    description: '',
    release_date: '',
    publisher_id: '',
    genres: [],
    image: null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [comicsRes, genresRes, publishersRes] = await Promise.all([
        comicsAPI.getComics({ limit: 1000 }),
        genresAPI.getGenres(),
        publishersAPI.getPublishers()
      ]);

      // Load ratings for each comic
      const comicsWithRatings = await Promise.all(
        comicsRes.data.map(async (comic) => {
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
        })
      );

      setComics(comicsWithRatings);
      setGenres(genresRes.data);
      setPublishers(publishersRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load comics');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateComic = async (e) => {
    e.preventDefault();
    
    try {
      const formData = new FormData();
      formData.append('title', comicForm.title);
      formData.append('type', comicForm.type);
      formData.append('status', comicForm.status);
      formData.append('description', comicForm.description);
      formData.append('release_date', comicForm.release_date);
      if (comicForm.publisher_id) {
        formData.append('publisher_id', comicForm.publisher_id);
      }
      if (comicForm.genres.length > 0) {
        formData.append('genres', comicForm.genres.join(','));
      }
      if (comicForm.image) {
        formData.append('image', comicForm.image);
      }

      await comicsAPI.createComic(formData);
      
      setShowCreateModal(false);
      setComicForm({
        title: '',
        type: 'Manga',
        status: 'ongoing',
        description: '',
        release_date: '',
        publisher_id: '',
        genres: [],
        image: null
      });
      toast.success('Comic created successfully');
      loadData();
    } catch (error) {
      console.error('Error creating comic:', error);
      toast.error('Failed to create comic');
    }
  };

  const handleUpdateComic = async (e) => {
    e.preventDefault();
    
    try {
      const updateData = {
        title: comicForm.title,
        type: comicForm.type,
        status: comicForm.status,
        description: comicForm.description,
        release_date: comicForm.release_date,
        publisher_id: comicForm.publisher_id ? parseInt(comicForm.publisher_id) : null,
        genres: comicForm.genres.map(id => parseInt(id))
      };

      await comicsAPI.updateComic(editingComic.comic_id, updateData);
      // If a new image file is selected, upload it
      if (comicForm.image) {
        await comicsAPI.updateComicImage(editingComic.comic_id, comicForm.image);
      }
      
      setEditingComic(null);
      setComicForm({
        title: '',
        type: 'Manga',
        status: 'ongoing',
        description: '',
        release_date: '',
        publisher_id: '',
        genres: [],
        image: null
      });
      toast.success('Comic updated successfully');
      loadData();
    } catch (error) {
      console.error('Error updating comic:', error);
      toast.error('Failed to update comic');
    }
  };

  const handleDeleteComic = async (comicId) => {
    if (!window.confirm('Are you sure you want to delete this comic?')) {
      return;
    }

    try {
      await comicsAPI.deleteComic(comicId);
      toast.success('Comic deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting comic:', error);
      toast.error('Failed to delete comic');
    }
  };

  const handleEditComic = (comic) => {
    setEditingComic(comic);
    setComicForm({
      title: comic.title,
      type: comic.type,
      status: comic.status,
      description: comic.description || '',
      release_date: comic.release_date || '',
      publisher_id: comic.publisher_id || '',
      genres: comic.genres ? comic.genres.map(g => g.genre_id.toString()) : [],
      image: null
    });
    setShowCreateModal(true);
  };

  const handleGenreChange = (genreId, checked) => {
    if (checked) {
      setComicForm(prev => ({
        ...prev,
        genres: [...prev.genres, genreId]
      }));
    } else {
      setComicForm(prev => ({
        ...prev,
        genres: prev.genres.filter(id => id !== genreId)
      }));
    }
  };

  const filteredComics = comics.filter(comic => {
    const matchesSearch = comic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         comic.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = !filters.genre || comic.genres?.some(g => g.genre_id.toString() === filters.genre);
    const matchesPublisher = !filters.publisher || comic.publisher_id?.toString() === filters.publisher;
    const matchesStatus = !filters.status || comic.status === filters.status;
    const matchesType = !filters.type || comic.type === filters.type;
    
    return matchesSearch && matchesGenre && matchesPublisher && matchesStatus && matchesType;
  });

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Comics</h1>
            <p className="text-gray-600">Create, edit, and manage comic entries</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Comic</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search comics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Genre Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
            <select
              value={filters.genre}
              onChange={(e) => setFilters(prev => ({ ...prev, genre: e.target.value }))}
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
              onChange={(e) => setFilters(prev => ({ ...prev, publisher: e.target.value }))}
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

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="hiatus">Hiatus</option>
            </select>
          </div>
        </div>
      </div>

      {/* Comics Grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {filteredComics.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No comics found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComics.map((comic) => (
              <div key={comic.comic_id} className="relative group">
                <ComicCard comic={comic} showFavoriteButton={false} />
                
                {/* Admin Actions */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex space-x-1">
                    <Link
                      to={`/comics/${comic.comic_id}`}
                      className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:text-blue-600"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleEditComic(comic)}
                      className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteComic(comic.comic_id)}
                      className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingComic(null);
          setComicForm({
            title: '',
            type: 'Manga',
            status: 'ongoing',
            description: '',
            release_date: '',
            publisher_id: '',
            genres: [],
            image: null
          });
        }}
        title={editingComic ? 'Edit Comic' : 'Create New Comic'}
        size="lg"
      >
        <form onSubmit={editingComic ? handleUpdateComic : handleCreateComic} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                value={comicForm.title}
                onChange={(e) => setComicForm(prev => ({ ...prev, title: e.target.value }))}
                className="input-field"
                placeholder="Enter comic title"
                required
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={comicForm.type}
                onChange={(e) => setComicForm(prev => ({ ...prev, type: e.target.value }))}
                className="input-field"
              >
                <option value="Manga">Manga</option>
                <option value="Manhwa">Manhwa</option>
                <option value="Manhua">Manhua</option>
                <option value="Webtoon">Webtoon</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={comicForm.status}
                onChange={(e) => setComicForm(prev => ({ ...prev, status: e.target.value }))}
                className="input-field"
              >
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="hiatus">Hiatus</option>
              </select>
            </div>

            {/* Publisher */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
              <select
                value={comicForm.publisher_id}
                onChange={(e) => setComicForm(prev => ({ ...prev, publisher_id: e.target.value }))}
                className="input-field"
              >
                <option value="">Select Publisher</option>
                {publishers.map(publisher => (
                  <option key={publisher.publisher_id} value={publisher.publisher_id}>
                    {publisher.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Release Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Release Date</label>
              <input
                type="date"
                value={comicForm.release_date}
                onChange={(e) => setComicForm(prev => ({ ...prev, release_date: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={comicForm.description}
              onChange={(e) => setComicForm(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="input-field"
              placeholder="Enter comic description"
            />
          </div>

          {/* Genres */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Genres</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {genres.map(genre => (
                <label key={genre.genre_id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={comicForm.genres.includes(genre.genre_id.toString())}
                    onChange={(e) => handleGenreChange(genre.genre_id.toString(), e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">{genre.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setComicForm(prev => ({ ...prev, image: e.target.files[0] }))}
              className="input-field"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false);
                setEditingComic(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {editingComic ? 'Update Comic' : 'Create Comic'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminComics;

