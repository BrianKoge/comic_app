import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Star, Search } from 'lucide-react';
import { genresAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';

const AdminGenres = () => {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingGenre, setEditingGenre] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [genreForm, setGenreForm] = useState({
    name: ''
  });

  useEffect(() => {
    loadGenres();
  }, []);

  const loadGenres = async () => {
    try {
      setLoading(true);
      const response = await genresAPI.getGenres();
      setGenres(response.data);
    } catch (error) {
      console.error('Error loading genres:', error);
      toast.error('Failed to load genres');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGenre = async (e) => {
    e.preventDefault();
    
    try {
      await genresAPI.createGenre(genreForm);
      
      setShowCreateModal(false);
      setGenreForm({ name: '' });
      toast.success('Genre created successfully');
      loadGenres();
    } catch (error) {
      console.error('Error creating genre:', error);
      toast.error(error.response?.data?.detail || 'Failed to create genre');
    }
  };

  const handleDeleteGenre = async (genreId) => {
    if (!window.confirm('Are you sure you want to delete this genre?')) {
      return;
    }

    try {
      await genresAPI.deleteGenre(genreId);
      toast.success('Genre deleted successfully');
      loadGenres();
    } catch (error) {
      console.error('Error deleting genre:', error);
      toast.error('Failed to delete genre');
    }
  };

  const filteredGenres = genres.filter(genre =>
    genre.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner size="xl" className="py-20" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Genres</h1>
            <p className="text-gray-600">Create, edit, and manage genre categories</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Genre</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search genres..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Genres List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {filteredGenres.length === 0 ? (
          <div className="text-center py-12">
            <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No genres found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredGenres.map((genre) => (
              <div key={genre.genre_id} className="card group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-yellow-100 p-2 rounded-full">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{genre.name}</h3>
                      <p className="text-sm text-gray-600">Genre</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditingGenre(genre);
                        setGenreForm({ name: genre.name });
                        setShowCreateModal(true);
                      }}
                      className="text-gray-400 hover:text-blue-600 p-1"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteGenre(genre.genre_id)}
                      className="text-gray-400 hover:text-red-600 p-1"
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
          setEditingGenre(null);
          setGenreForm({ name: '' });
        }}
        title={editingGenre ? 'Edit Genre' : 'Create New Genre'}
      >
        <form onSubmit={handleCreateGenre} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              value={genreForm.name}
              onChange={(e) => setGenreForm(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              placeholder="Enter genre name"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false);
                setEditingGenre(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {editingGenre ? 'Update Genre' : 'Create Genre'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminGenres;

