'use client'

import { useEffect } from 'react'

export default function ServiceWorkerCleanup() {
  useEffect(() => {
    // Aggressive service worker and cache cleanup
    const cleanup = async () => {
      try {
        // Unregister all service workers
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations()
          console.log(`Found ${registrations.length} service workers`)

          for (const registration of registrations) {
            const success = await registration.unregister()
            console.log(`Service worker ${registration.scope} unregistered: ${success}`)
          }
        }

        // Clear all caches
        if ('caches' in window) {
          const cacheNames = await caches.keys()
          console.log(`Found ${cacheNames.length} caches`)

          for (const cacheName of cacheNames) {
            const success = await caches.delete(cacheName)
            console.log(`Cache ${cacheName} deleted: ${success}`)
          }
        }

        // Prevent future service worker registrations
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register = () => {
            console.log('Service worker registration blocked')
            return Promise.reject(new Error('Service worker registration disabled'))
          }
        }

        console.log('Service worker and cache cleanup completed')
      } catch (error) {
        console.error('Error during cleanup:', error)
      }
    }

    // Run cleanup immediately
    cleanup()

    // Also run on page visibility change (when user switches tabs)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        cleanup()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return null // This component doesn't render anything
}