import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import type { CalendarEvent } from '../types/workflow'

export function useCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchEvents()
      // Set up real-time subscription
      const subscription = supabase
        .channel('calendar_events')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' }, () => {
          fetchEvents()
        })
        .subscribe()

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [user])

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('user_id', user?.id)
        .order('start_time', { ascending: true })

      if (error) throw error
      setEvents(data || [])
    } catch (error) {
      console.error('Error fetching events:', error)
      toast.error('Failed to fetch calendar events')
    } finally {
      setLoading(false)
    }
  }

  const createEvent = async (event: Omit<CalendarEvent, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert({
          ...event,
          user_id: user?.id!,
        })
        .select()
        .single()

      if (error) throw error
      setEvents(prev => [...prev, data])
      toast.success('Event created successfully')
      return data
    } catch (error) {
      console.error('Error creating event:', error)
      toast.error('Failed to create event')
      throw error
    }
  }

  const updateEvent = async (id: string, updates: Partial<CalendarEvent>) => {
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setEvents(prev => prev.map(e => e.id === id ? data : e))
      toast.success('Event updated successfully')
      return data
    } catch (error) {
      console.error('Error updating event:', error)
      toast.error('Failed to update event')
      throw error
    }
  }

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', id)

      if (error) throw error
      setEvents(prev => prev.filter(e => e.id !== id))
      toast.success('Event deleted successfully')
    } catch (error) {
      console.error('Error deleting event:', error)
      toast.error('Failed to delete event')
      throw error
    }
  }

  return {
    events,
    loading,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent
  }
}