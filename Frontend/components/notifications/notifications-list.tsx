'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bell, BellRing, Check, X } from 'lucide-react'
import { apiClient, Notification } from '@/lib/api'

interface NotificationsListProps {
  userId: number
  userType: 'PATIENT' | 'DOCTOR'
}

export default function NotificationsList({ userId, userType }: NotificationsListProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')

  useEffect(() => {
    fetchNotifications()
  }, [userId, userType])

  const fetchNotifications = async () => {
    try {
      const response = userType === 'PATIENT'
        ? await apiClient.getNotificationsByPatient(userId)
        : await apiClient.getNotificationsByDoctor(userId)

      if (response.data) {
        setNotifications(response.data.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ))
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: number) => {
    try {
      await apiClient.markNotificationAsRead(id)
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === id ? { ...notif, status: 'READ' as const, readAt: new Date().toISOString() } : notif
        )
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      if (userType === 'PATIENT') {
        await apiClient.markAllAsReadByPatient(userId)
      } else {
        await apiClient.markAllAsReadByDoctor(userId)
      }
      setNotifications(prev =>
        prev.map(notif => ({
          ...notif,
          status: 'READ' as const,
          readAt: notif.readAt || new Date().toISOString()
        }))
      )
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return notif.status === 'UNREAD'
    if (filter === 'read') return notif.status === 'READ'
    return true
  })

  const unreadCount = notifications.filter(n => n.status === 'UNREAD').length

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading notifications...</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {unreadCount > 0 ? (
            <BellRing className="w-5 h-5 text-primary" />
          ) : (
            <Bell className="w-5 h-5" />
          )}
          <h3 className="text-lg font-semibold">
            Notifications ({notifications.length})
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount} unread
              </Badge>
            )}
          </h3>
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllAsRead} size="sm">
            Mark All Read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'unread', 'read'] as const).map((filterType) => (
          <Button
            key={filterType}
            variant={filter === filterType ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(filterType)}
          >
            {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            {filterType === 'unread' && unreadCount > 0 && ` (${unreadCount})`}
          </Button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`p-4 ${notification.status === 'UNREAD' ? 'bg-blue-50 border-blue-200' : ''}`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={notification.type === 'APPOINTMENT' ? 'default' : 'secondary'}>
                        {notification.type}
                      </Badge>
                      {notification.status === 'UNREAD' && (
                        <Badge variant="outline" className="text-blue-600">
                          Unread
                        </Badge>
                      )}
                    </div>
                    <h4 className="font-medium text-sm">{notification.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {notification.status === 'UNREAD' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markAsRead(notification.id)}
                      className="ml-2"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {filter === 'unread'
              ? 'No unread notifications.'
              : filter === 'read'
              ? 'No read notifications.'
              : 'No notifications yet.'
            }
          </p>
        </Card>
      )}
    </div>
  )
}