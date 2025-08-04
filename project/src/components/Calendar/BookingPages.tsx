import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Calendar, Users, Clock, Settings, ExternalLink, Copy, Edit, Trash2, Eye } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

export function BookingPages() {
  const { user } = useAuth()
  const [bookingPages, setBookingPages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingPage, setEditingPage] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    duration_minutes: 30,
    booking_type: 'one_on_one',
    is_active: true
  })

  React.useEffect(() => {
    if (user) {
      fetchBookingPages()
    }
  }, [user])

  const fetchBookingPages = async () => {
    try {
      const { data, error } = await supabase
        .from('booking_pages')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setBookingPages(data || [])
    } catch (error) {
      console.error('Error fetching booking pages:', error)
      toast.error('Failed to fetch booking pages')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data, error } = await supabase
        .from('booking_pages')
        .insert({
          ...formData,
          user_id: user?.id,
          availability: {
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            working_hours: [
              { day: 1, start: '09:00', end: '17:00' },
              { day: 2, start: '09:00', end: '17:00' },
              { day: 3, start: '09:00', end: '17:00' },
              { day: 4, start: '09:00', end: '17:00' },
              { day: 5, start: '09:00', end: '17:00' }
            ]
          },
          forms: {},
          integrations: {},
          branding: {}
        })
        .select()
        .single()

      if (error) throw error
      setBookingPages(prev => [data, ...prev])
      setShowCreateModal(false)
      setFormData({
        name: '',
        slug: '',
        description: '',
        duration_minutes: 30,
        booking_type: 'one_on_one',
        is_active: true
      })
      toast.success('Booking page created successfully')
    } catch (error) {
      console.error('Error creating booking page:', error)
      toast.error('Failed to create booking page')
    }
  }

  const handleToggleActive = async (pageId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('booking_pages')
        .update({ is_active: !currentStatus })
        .eq('id', pageId)

      if (error) throw error
      setBookingPages(prev => prev.map(page => 
        page.id === pageId ? { ...page, is_active: !currentStatus } : page
      ))
      toast.success(`Booking page ${!currentStatus ? 'activated' : 'deactivated'}`)
    } catch (error) {
      console.error('Error updating booking page:', error)
      toast.error('Failed to update booking page')
    }
  }

  const handleDeletePage = async (pageId: string) => {
    if (!window.confirm('Are you sure you want to delete this booking page?')) return
    
    try {
      const { error } = await supabase
        .from('booking_pages')
        .delete()
        .eq('id', pageId)

      if (error) throw error
      setBookingPages(prev => prev.filter(page => page.id !== pageId))
      toast.success('Booking page deleted successfully')
    } catch (error) {
      console.error('Error deleting booking page:', error)
      toast.error('Failed to delete booking page')
    }
  }

  const copyBookingLink = (slug: string) => {
    const link = `${window.location.origin}/book/${slug}`
    navigator.clipboard.writeText(link)
    toast.success('Booking link copied to clipboard')
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Booking Pages</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create and manage your scheduling pages
          </p>
        </div>
        
        <motion.button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-5 h-5" />
          <span>New Booking Page</span>
        </motion.button>
      </div>

      {bookingPages.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No booking pages yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first booking page to start accepting appointments
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Create Booking Page
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookingPages.map((page, index) => (
            <motion.div
              key={page.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
              whileHover={{ scale: 1.02, y: -4 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {page.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      /{page.slug}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => handleToggleActive(page.id, page.is_active)}
                  className={`w-3 h-3 rounded-full ${
                    page.is_active ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                  title={page.is_active ? 'Active' : 'Inactive'}
                />
              </div>

              {page.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {page.description}
                </p>
              )}

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">{page.duration_minutes} min</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900 dark:text-white capitalize">
                      {page.booking_type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Created:</span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(page.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => window.open(`/book/${page.slug}`, '_blank')}
                  className="flex-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors flex items-center justify-center space-x-1"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>
                
                <button 
                  onClick={() => copyBookingLink(page.slug)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  title="Copy booking link"
                >
                  <Copy className="w-4 h-4" />
                </button>
                
                <button 
                  onClick={() => {
                    setEditingPage(page)
                    setFormData({
                      name: page.name,
                      slug: page.slug,
                      description: page.description || '',
                      duration_minutes: page.duration_minutes,
                      booking_type: page.booking_type,
                      is_active: page.is_active
                    })
                    setShowCreateModal(true)
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  title="Edit booking page"
                >
                  <Edit className="w-4 h-4" />
                </button>
                
                <button 
                  onClick={() => handleDeletePage(page.id)}
                  className="p-2 text-red-400 hover:text-red-600 transition-colors"
                  title="Delete booking page"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => {
            setShowCreateModal(false)
            setEditingPage(null)
            setFormData({
              name: '',
              slug: '',
              description: '',
              duration_minutes: 30,
              booking_type: 'one_on_one',
              is_active: true
            })
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingPage ? 'Edit Booking Page' : 'Create New Booking Page'}
            </h3>
            
            <form onSubmit={handleCreatePage} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Page Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      name: e.target.value,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                    }))
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="e.g., Product Demo"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  URL Slug
                </label>
                <div className="flex items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">/book/</span>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="product-demo"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={3}
                  placeholder="Brief description of this booking page"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="480"
                    step="15"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Booking Type
                  </label>
                  <select
                    value={formData.booking_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, booking_type: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="one_on_one">One-on-One</option>
                    <option value="group">Group</option>
                    <option value="panel">Panel</option>
                    <option value="round_robin">Round Robin</option>
                  </select>
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label htmlFor="is_active" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                  Active (visible to visitors)
                </label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false)
                    setEditingPage(null)
                    setFormData({
                      name: '',
                      slug: '',
                      description: '',
                      duration_minutes: 30,
                      booking_type: 'one_on_one',
                      is_active: true
                    })
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  {editingPage ? 'Update Page' : 'Create Page'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}