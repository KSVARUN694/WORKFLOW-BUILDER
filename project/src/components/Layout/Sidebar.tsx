import React from 'react'
import { motion } from 'framer-motion'
import { 
  Home, Workflow, Play, BarChart3, Settings, Crown, 
  Calendar, Zap, Brain, Users, Puzzle, Store,
  ChevronRight, Sparkles
} from 'lucide-react'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  onPremiumClick: () => void
}

export function Sidebar({ activeTab, onTabChange, onPremiumClick }: SidebarProps) {
  const menuSections = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: Home, badge: null },
      ]
    },
    {
      title: 'Automation',
      items: [
        { id: 'workflows', label: 'Workflows', icon: Workflow, badge: null },
        { id: 'executions', label: 'Executions', icon: Play, badge: null },
        { id: 'templates', label: 'Templates', icon: Puzzle, badge: null },
      ]
    },
    {
      title: 'Calendar',
      items: [
        { id: 'calendar', label: 'Calendar', icon: Calendar, badge: null },
        { id: 'booking-pages', label: 'Booking Pages', icon: Users, badge: null },
      ]
    },
    {
      title: 'Insights',
      items: [
        { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null },
        { id: 'ai-insights', label: 'AI Insights', icon: Brain, badge: 'NEW' },
      ]
    },
    {
      title: 'Settings',
      items: [
        { id: 'integrations', label: 'Integrations', icon: Zap, badge: null },
        { id: 'settings', label: 'Settings', icon: Settings, badge: null },
      ]
    }
  ]

  return (
    <aside className="w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full overflow-y-auto">
      <div className="p-6">
        {/* Premium Upgrade */}
        <motion.button
          onClick={onPremiumClick}
          className="w-full mb-6 p-4 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-size-200 bg-pos-0 hover:bg-pos-100 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Crown className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">Go Premium</div>
                <div className="text-xs opacity-90">Unlock AI features</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </motion.button>

        {/* Navigation Menu */}
        <nav className="space-y-6">
          {menuSections.map((section, sectionIndex) => (
            <div key={section.title}>
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon
                  const isActive = activeTab === item.id
                  
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all duration-200 group ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 shadow-sm'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (sectionIndex * 0.1) + (itemIndex * 0.05) }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-5 h-5 transition-colors ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
                        }`} />
                        <span className="font-medium text-sm">{item.label}</span>
                      </div>
                      
                      {item.badge && (
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                          item.badge === 'NEW' 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* AI Insights Panel */}
        <motion.div
          className="mt-8 p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
              AI Insights
            </span>
          </div>
          <p className="text-xs text-purple-700 dark:text-purple-300 mb-3">
            Your workflows are performing 23% better this week!
          </p>
          <button className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium">
            View Details →
          </button>
        </motion.div>
      </div>
    </aside>
  )
}