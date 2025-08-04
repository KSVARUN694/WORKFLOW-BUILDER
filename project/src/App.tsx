import React, { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { LandingPage } from './components/Auth/LandingPage'
import { PremiumModal } from './components/UI/PremiumModal'
import { Header } from './components/Layout/Header'
import { Sidebar } from './components/Layout/Sidebar'
import { Dashboard } from './components/Dashboard/Dashboard'
import { WorkflowList } from './components/Workflows/WorkflowList'
import { WorkflowEditor } from './components/Workflows/WorkflowEditor'
import { ExecutionsList } from './components/Executions/ExecutionsList'
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard'
import { SettingsPage } from './components/Settings/SettingsPage'
import { CalendarView } from './components/Calendar/CalendarView'
import { BookingPages } from './components/Calendar/BookingPages'
import { IntegrationsPage } from './components/Integrations/IntegrationsPage'
import { TemplateMarketplace } from './components/Templates/TemplateMarketplace'
import { AIInsightsPage } from './components/AI/AIInsightsPage'
import { AIChat } from './components/AI/AIChat'
import type { Tables } from './lib/supabase'

function AppContent() {
  const { user, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [editingWorkflow, setEditingWorkflow] = useState<Tables<'workflows'> | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [showPremiumModal, setShowPremiumModal] = useState(false)

  // Listen for analytics navigation event
  React.useEffect(() => {
    const handleNavigateToAnalytics = () => {
      setActiveTab('analytics')
    }
    
    const handleNavigateToSettings = () => {
      setActiveTab('settings')
    }
    
    window.addEventListener('navigate-to-analytics', handleNavigateToAnalytics)
    window.addEventListener('navigate-to-settings', handleNavigateToSettings)
    return () => window.removeEventListener('navigate-to-analytics', handleNavigateToAnalytics)
    return () => {
      window.removeEventListener('navigate-to-analytics', handleNavigateToAnalytics)
      window.removeEventListener('navigate-to-settings', handleNavigateToSettings)
    }
  }, [])

  const handleCreateWorkflow = () => {
    setEditingWorkflow(null)
    setShowEditor(true)
  }

  const handleEditWorkflow = (workflow: Tables<'workflows'>) => {
    setEditingWorkflow(workflow)
    setShowEditor(true)
  }

  const handleBackFromEditor = () => {
    setShowEditor(false)
    setEditingWorkflow(null)
    setActiveTab('workflows')
  }

  const handleCreateBookingPage = () => {
    setActiveTab('booking-pages')
  }

  const handleUseTemplate = (workflow: Tables<'workflows'>) => {
    setEditingWorkflow(workflow)
    setShowEditor(true)
  }
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading WorkflowPro...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LandingPage />
  }

  if (showEditor) {
    return (
      <WorkflowEditor 
        workflow={editingWorkflow || undefined}
        onBack={handleBackFromEditor}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="flex h-[calc(100vh-4rem)]">
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab}
          onPremiumClick={() => setShowPremiumModal(true)}
        />
        <main className="flex-1 overflow-auto">
          {activeTab === 'dashboard' && (
            <Dashboard 
              onCreateWorkflow={handleCreateWorkflow}
              onCreateBookingPage={handleCreateBookingPage}
            />
          )}
          {activeTab === 'workflows' && (
            <WorkflowList 
              onCreateWorkflow={handleCreateWorkflow}
              onEditWorkflow={handleEditWorkflow}
            />
          )}
          {activeTab === 'executions' && (
            <ExecutionsList />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}
          {activeTab === 'calendar' && (
            <CalendarView />
          )}
          {activeTab === 'booking-pages' && (
            <BookingPages />
          )}
          {activeTab === 'integrations' && (
            <IntegrationsPage />
          )}
          {activeTab === 'settings' && (
            <SettingsPage />
          )}
          {activeTab === 'templates' && (
            <TemplateMarketplace onUseTemplate={handleUseTemplate} />
          )}
          {activeTab === 'ai-insights' && (
            <AIInsightsPage />
          )}
        </main>
      </div>
      
      {/* AI Chat - Available on all pages */}
      <AIChat />
      
      <PremiumModal 
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
      />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--toast-bg)',
                color: 'var(--toast-color)',
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App