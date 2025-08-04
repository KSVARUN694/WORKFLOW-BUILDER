import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Star, Download, Crown, Zap, Calendar, Users, Mail, MessageSquare, ShoppingCart, FileText } from 'lucide-react'
import { useWorkflows } from '../../hooks/useWorkflows'
import toast from 'react-hot-toast'

interface TemplateMarketplaceProps {
  onUseTemplate?: (template: any) => void
}

export function TemplateMarketplace({ onUseTemplate }: TemplateMarketplaceProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const { createFromTemplate } = useWorkflows()

  const categories = [
    { id: 'all', label: 'All Templates' },
    { id: 'sales', label: 'Sales' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'hr', label: 'HR' },
    { id: 'support', label: 'Support' },
    { id: 'ecommerce', label: 'E-commerce' }
  ]

  const templates = [
    {
      id: '1',
      name: 'Sales Lead Automation',
      description: 'Automatically capture, qualify, and follow up with sales leads through multiple touchpoints',
      category: 'sales',
      rating: 4.8,
      downloads: 1250,
      isPremium: false,
      price: 0,
      icon: Zap,
      tags: ['CRM', 'Email', 'Lead Generation', 'Automation'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'Form Submission', config: { form_id: 'lead_form' } }
          },
          {
            id: 'condition-1',
            type: 'condition',
            position: { x: 300, y: 100 },
            data: { label: 'Lead Score Check', config: { condition: 'score > 50' } }
          },
          {
            id: 'action-1',
            type: 'action',
            position: { x: 500, y: 50 },
            data: { label: 'Update CRM', config: { crm: 'hubspot' } }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 700, y: 50 },
            data: { label: 'Send Welcome Email', config: { template: 'welcome' } }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 500, y: 150 },
            data: { label: 'Send Nurture Email', config: { template: 'nurture' } }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'condition-1', type: 'sequence' },
          { id: 'e2-3', source: 'condition-1', target: 'action-1', type: 'dependency', sourceHandle: 'true' },
          { id: 'e3-4', source: 'action-1', target: 'email-1', type: 'sequence' },
          { id: 'e2-5', source: 'condition-1', target: 'email-2', type: 'dependency', sourceHandle: 'false' }
        ]
      }
    },
    {
      id: '2',
      name: 'Customer Onboarding Suite',
      description: 'Complete customer onboarding journey with welcome sequences, task assignments, and progress tracking',
      category: 'support',
      rating: 4.9,
      downloads: 890,
      isPremium: true,
      price: 29,
      icon: Users,
      tags: ['Onboarding', 'Email', 'Tasks', 'Customer Success'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'New Customer Signup', config: {} }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 300, y: 100 },
            data: { label: 'Welcome Email', config: { template: 'welcome_customer' } }
          },
          {
            id: 'delay-1',
            type: 'delay',
            position: { x: 500, y: 100 },
            data: { label: '1 Day Delay', config: { duration: '1d' } }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 700, y: 100 },
            data: { label: 'Getting Started Guide', config: { template: 'getting_started' } }
          },
          {
            id: 'delay-2',
            type: 'delay',
            position: { x: 900, y: 100 },
            data: { label: '3 Day Delay', config: { duration: '3d' } }
          },
          {
            id: 'email-3',
            type: 'email',
            position: { x: 1100, y: 100 },
            data: { label: 'Check-in Email', config: { template: 'checkin' } }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'email-1', type: 'sequence' },
          { id: 'e2-3', source: 'email-1', target: 'delay-1', type: 'sequence' },
          { id: 'e3-4', source: 'delay-1', target: 'email-2', type: 'sequence' },
          { id: 'e4-5', source: 'email-2', target: 'delay-2', type: 'sequence' },
          { id: 'e5-6', source: 'delay-2', target: 'email-3', type: 'sequence' }
        ]
      }
    },
    {
      id: '3',
      name: 'Email Marketing Campaign',
      description: 'Automated email sequences with personalization, A/B testing, and performance analytics',
      category: 'marketing',
      rating: 4.7,
      downloads: 1100,
      isPremium: false,
      price: 0,
      icon: Mail,
      tags: ['Email', 'Marketing', 'Analytics', 'Personalization'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'Subscriber Added', config: {} }
          },
          {
            id: 'condition-1',
            type: 'condition',
            position: { x: 300, y: 100 },
            data: { label: 'Segment Check', config: { condition: 'segment === "premium"' } }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 500, y: 50 },
            data: { label: 'Premium Welcome Series', config: { template: 'premium_welcome' } }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 500, y: 150 },
            data: { label: 'Standard Welcome Series', config: { template: 'standard_welcome' } }
          },
          {
            id: 'delay-1',
            type: 'delay',
            position: { x: 700, y: 100 },
            data: { label: '7 Day Delay', config: { duration: '7d' } }
          },
          {
            id: 'email-3',
            type: 'email',
            position: { x: 900, y: 100 },
            data: { label: 'Follow-up Campaign', config: { template: 'followup' } }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'condition-1', type: 'sequence' },
          { id: 'e2-3', source: 'condition-1', target: 'email-1', type: 'dependency', sourceHandle: 'true' },
          { id: 'e2-4', source: 'condition-1', target: 'email-2', type: 'dependency', sourceHandle: 'false' },
          { id: 'e3-5', source: 'email-1', target: 'delay-1', type: 'sequence' },
          { id: 'e4-5', source: 'email-2', target: 'delay-1', type: 'sequence' },
          { id: 'e5-6', source: 'delay-1', target: 'email-3', type: 'sequence' }
        ]
      }
    },
    {
      id: '4',
      name: 'E-commerce Order Processing',
      description: 'Complete order fulfillment workflow with inventory checks, payment processing, and shipping notifications',
      category: 'ecommerce',
      rating: 4.6,
      downloads: 750,
      isPremium: true,
      price: 39,
      icon: ShoppingCart,
      tags: ['E-commerce', 'Orders', 'Inventory', 'Shipping'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'Order Placed', config: {} }
          },
          {
            id: 'condition-1',
            type: 'condition',
            position: { x: 300, y: 100 },
            data: { label: 'Inventory Check', config: { condition: 'inventory > 0' } }
          },
          {
            id: 'action-1',
            type: 'action',
            position: { x: 500, y: 50 },
            data: { label: 'Process Payment', config: { payment_gateway: 'stripe' } }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 700, y: 50 },
            data: { label: 'Order Confirmation', config: { template: 'order_confirmation' } }
          },
          {
            id: 'action-2',
            type: 'action',
            position: { x: 900, y: 50 },
            data: { label: 'Update Inventory', config: {} }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 500, y: 150 },
            data: { label: 'Out of Stock Notice', config: { template: 'out_of_stock' } }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'condition-1', type: 'sequence' },
          { id: 'e2-3', source: 'condition-1', target: 'action-1', type: 'dependency', sourceHandle: 'true' },
          { id: 'e3-4', source: 'action-1', target: 'email-1', type: 'sequence' },
          { id: 'e4-5', source: 'email-1', target: 'action-2', type: 'sequence' },
          { id: 'e2-6', source: 'condition-1', target: 'email-2', type: 'dependency', sourceHandle: 'false' }
        ]
      }
    },
    {
      id: '5',
      name: 'HR Employee Onboarding',
      description: 'Streamlined employee onboarding process with document collection, training assignments, and progress tracking',
      category: 'hr',
      rating: 4.5,
      downloads: 420,
      isPremium: false,
      price: 0,
      icon: FileText,
      tags: ['HR', 'Onboarding', 'Documents', 'Training'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'Offer Accepted', config: {} }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 300, y: 100 },
            data: { label: 'Welcome Package', config: { template: 'hr_welcome' } }
          },
          {
            id: 'action-1',
            type: 'action',
            position: { x: 500, y: 100 },
            data: { label: 'Create HR Profile', config: {} }
          },
          {
            id: 'approval-1',
            type: 'approval',
            position: { x: 700, y: 100 },
            data: { label: 'Manager Approval', config: { assignees: ['hr_manager'] } }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 900, y: 100 },
            data: { label: 'First Day Instructions', config: { template: 'first_day' } }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'email-1', type: 'sequence' },
          { id: 'e2-3', source: 'email-1', target: 'action-1', type: 'sequence' },
          { id: 'e3-4', source: 'action-1', target: 'approval-1', type: 'sequence' },
          { id: 'e4-5', source: 'approval-1', target: 'email-2', type: 'sequence' }
        ]
      }
    },
    {
      id: '6',
      name: 'Customer Support Ticket',
      description: 'Automated support ticket routing with priority classification and escalation workflows',
      category: 'support',
      rating: 4.4,
      downloads: 680,
      isPremium: false,
      price: 0,
      icon: MessageSquare,
      tags: ['Support', 'Tickets', 'Escalation', 'Priority'],
      workflow_data: {
        nodes: [
          {
            id: 'trigger-1',
            type: 'trigger',
            position: { x: 100, y: 100 },
            data: { label: 'Ticket Created', config: {} }
          },
          {
            id: 'condition-1',
            type: 'condition',
            position: { x: 300, y: 100 },
            data: { label: 'Priority Check', config: { condition: 'priority === "high"' } }
          },
          {
            id: 'email-1',
            type: 'email',
            position: { x: 500, y: 50 },
            data: { label: 'Urgent Alert', config: { template: 'urgent_ticket' } }
          },
          {
            id: 'action-1',
            type: 'action',
            position: { x: 700, y: 50 },
            data: { label: 'Assign to Senior Agent', config: {} }
          },
          {
            id: 'email-2',
            type: 'email',
            position: { x: 500, y: 150 },
            data: { label: 'Standard Response', config: { template: 'standard_ticket' } }
          },
          {
            id: 'action-2',
            type: 'action',
            position: { x: 700, y: 150 },
            data: { label: 'Assign to Agent Pool', config: {} }
          }
        ],
        edges: [
          { id: 'e1-2', source: 'trigger-1', target: 'condition-1', type: 'sequence' },
          { id: 'e2-3', source: 'condition-1', target: 'email-1', type: 'dependency', sourceHandle: 'true' },
          { id: 'e3-4', source: 'email-1', target: 'action-1', type: 'sequence' },
          { id: 'e2-5', source: 'condition-1', target: 'email-2', type: 'dependency', sourceHandle: 'false' },
          { id: 'e5-6', source: 'email-2', target: 'action-2', type: 'sequence' }
        ]
      }
    }
  ]

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleUseTemplate = async (template: any) => {
    try {
      const workflow = await createFromTemplate(template)
      toast.success(`Template "${template.name}" imported successfully!`)
      if (onUseTemplate) {
        onUseTemplate(workflow)
      }
    } catch (error) {
      console.error('Error using template:', error)
      toast.error('Failed to import template')
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Workflow Templates</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Discover and use pre-built workflow templates to accelerate your automation
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => {
          const Icon = template.icon
          
          return (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all group"
              whileHover={{ scale: 1.02, y: -4 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {template.name}
                    </h3>
                    {template.isPremium && (
                      <div className="flex items-center space-x-1 mt-1">
                        <Crown className="w-3 h-3 text-yellow-500" />
                        <span className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
                          Premium
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {template.rating}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <Download className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {template.downloads}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {template.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {template.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {template.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                    +{template.tags.length - 3}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {template.isPremium ? `$${template.price}` : 'Free'}
                </div>
                
                <motion.button
                  onClick={() => handleUseTemplate(template)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    template.isPremium
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Use Template
                </motion.button>
              </div>
            </motion.div>
          )
        })}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No templates found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  )
}