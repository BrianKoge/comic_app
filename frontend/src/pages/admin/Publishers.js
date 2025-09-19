import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Building2, Calendar, Globe } from 'lucide-react';
import { publishersAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';

const AdminPublishers = () => {
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPublisher, setEditingPublisher] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [publisherForm, setPublisherForm] = useState({
    name: '',
    country: '',
    founded_year: ''
  });

  useEffect(() => {
    loadPublishers();
  }, []);

  const loadPublishers = async () => {
    try {
      setLoading(true);
      const response = await publishersAPI.getPublishers();
      setPublishers(response.data);
    } catch (error) {
      console.error('Error loading publishers:', error);
      toast.error('Failed to load publishers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePublisher = async (e) => {
    e.preventDefault();
    
    try {
      const data = {
        ...publisherForm,
        founded_year: publisherForm.founded_year ? parseInt(publisherForm.founded_year) : null
      };
      
      await publishersAPI.createPublisher(data);
      
      setShowCreateModal(false);
      setPublisherForm({ name: '', country: '', founded_year: '' });
      toast.success('Publisher created successfully');
      loadPublishers();
    } catch (error) {
      console.error('Error creating publisher:', error);
      toast.error(error.response?.data?.detail || 'Failed to create publisher');
    }
  };

  const handleDeletePublisher = async (publisherId) => {
    if (!window.confirm('Are you sure you want to delete this publisher?')) {
      return;
    }

    try {
      await publishersAPI.deletePublisher(publisherId);
      toast.success('Publisher deleted successfully');
      loadPublishers();
    } catch (error) {
      console.error('Error deleting publisher:', error);
      toast.error('Failed to delete publisher');
    }
  };

  const filteredPublishers = publishers.filter(publisher =>
    publisher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    publisher.country?.toLowerCase().includes(searchTerm.toLowerCase())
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
            <h1 className="text-3xl font-bold text-gray-900">Manage Publishers</h1>
            <p className="text-gray-600">Create, edit, and manage publisher entries</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Publisher</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Building2 className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search publishers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Publishers List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {filteredPublishers.length === 0 ? (
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No publishers found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPublishers.map((publisher) => (
              <div key={publisher.publisher_id} className="card group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <Building2 className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{publisher.name}</h3>
                      <p className="text-sm text-gray-600">Publisher</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditingPublisher(publisher);
                        setPublisherForm({
                          name: publisher.name,
                          country: publisher.country || '',
                          founded_year: publisher.founded_year?.toString() || ''
                        });
                        setShowCreateModal(true);
                      }}
                      className="text-gray-400 hover:text-blue-600 p-1"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePublisher(publisher.publisher_id)}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {publisher.country && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Globe className="h-4 w-4" />
                      <span>{publisher.country}</span>
                    </div>
                  )}
                  
                  {publisher.founded_year && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>Founded {publisher.founded_year}</span>
                    </div>
                  )}
                  
                  <div className="text-sm text-gray-500">
                    Added {new Date(publisher.created_at).toLocaleDateString()}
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
          setEditingPublisher(null);
          setPublisherForm({ name: '', country: '', founded_year: '' });
        }}
        title={editingPublisher ? 'Edit Publisher' : 'Create New Publisher'}
      >
        <form onSubmit={handleCreatePublisher} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              value={publisherForm.name}
              onChange={(e) => setPublisherForm(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              placeholder="Enter publisher name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
            <input
              type="text"
              value={publisherForm.country}
              onChange={(e) => setPublisherForm(prev => ({ ...prev, country: e.target.value }))}
              className="input-field"
              placeholder="Enter country"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Founded Year</label>
            <input
              type="number"
              value={publisherForm.founded_year}
              onChange={(e) => setPublisherForm(prev => ({ ...prev, founded_year: e.target.value }))}
              className="input-field"
              placeholder="Enter founded year"
              min="1800"
              max={new Date().getFullYear()}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowCreateModal(false);
                setEditingPublisher(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {editingPublisher ? 'Update Publisher' : 'Create Publisher'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPublishers;

