import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import type { UserSettings } from '../types/workflow'

const defaultSettings: UserSettings = {
  theme: 'light',
  layout_view: 'grid',
  animations_enabled: true,
  default_workflow_type: 'webhook',
  notifications: {
    email_on_failure: true,
    email_on_success: false,
    browser_notifications: true
  },
  editor_preferences: {
    snap_to_grid: true,
    show_minimap: true,
    auto_save: true,
    auto_save_interval: 30
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      loadSettings()
    }
  }, [user])

  const loadSettings = () => {
    try {
      const stored = localStorage.getItem(`settings_${user?.id}`)
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) })
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = (updates: Partial<UserSettings>) => {
    const newSettings = { ...settings, ...updates }
    setSettings(newSettings)
    
    try {
      localStorage.setItem(`settings_${user?.id}`, JSON.stringify(newSettings))
    } catch (error) {
      console.error('Error saving settings:', error)
    }
  }

  const resetSettings = () => {
    setSettings(defaultSettings)
    try {
      localStorage.removeItem(`settings_${user?.id}`)
    } catch (error) {
      console.error('Error resetting settings:', error)
    }
  }

  return {
    settings,
    loading,
    updateSettings,
    resetSettings
  }
}