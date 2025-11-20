// Base auth utilities
const createAuthForType = (userType: 'PATIENT' | 'DOCTOR') => {
  const prefix = userType.toLowerCase()

  return {
    getToken: () => {
      if (typeof window === 'undefined') return null
      return localStorage.getItem(`${prefix}_token`)
    },
    getUserId: () => {
      if (typeof window === 'undefined') return null
      return localStorage.getItem(`${prefix}_userId`)
    },
    getUserType: () => {
      return userType
    },
    getUserName: () => {
      if (typeof window === 'undefined') return null
      return localStorage.getItem(`${prefix}_userName`)
    },

    setAuth: (token: string, userId: string, userName: string) => {
      if (typeof window === 'undefined') return
      localStorage.setItem(`${prefix}_token`, token)
      localStorage.setItem(`${prefix}_userId`, userId)
      localStorage.setItem(`${prefix}_userType`, userType)
      localStorage.setItem(`${prefix}_userName`, userName)
    },

    clearAuth: () => {
      if (typeof window === 'undefined') return
      localStorage.removeItem(`${prefix}_token`)
      localStorage.removeItem(`${prefix}_userId`)
      localStorage.removeItem(`${prefix}_userType`)
      localStorage.removeItem(`${prefix}_userName`)
    },

    isAuthenticated: () => {
      if (typeof window === 'undefined') return false
      return !!localStorage.getItem(`${prefix}_token`)
    },

    logout: () => {
      // Only clear this user's auth, not the other type
      createAuthForType(userType).clearAuth()
      if (typeof window !== 'undefined') {
        // Redirect to appropriate login page
        window.location.href = userType === 'PATIENT' ? '/patient/login' : '/doctor/login'
      }
    }
  }
}

// Export separate auth instances for each user type
export const patientAuth = createAuthForType('PATIENT')
export const doctorAuth = createAuthForType('DOCTOR')

// Legacy auth for backward compatibility (uses current context)
export const auth = {
  getToken: () => {
    // Try to get token based on current context or fallback to patient
    if (typeof window === 'undefined') return null
    const currentPath = window.location.pathname
    if (currentPath.includes('/doctor')) {
      return doctorAuth.getToken()
    }
    return patientAuth.getToken() || localStorage.getItem('token') // fallback for old data
  },
  getUserId: () => {
    if (typeof window === 'undefined') return null
    const currentPath = window.location.pathname
    if (currentPath.includes('/doctor')) {
      return doctorAuth.getUserId()
    }
    return patientAuth.getUserId() || localStorage.getItem('userId') // fallback
  },
  getUserType: () => {
    if (typeof window === 'undefined') return null
    const currentPath = window.location.pathname
    if (currentPath.includes('/doctor')) {
      return doctorAuth.getUserType()
    }
    return patientAuth.getUserType() || localStorage.getItem('userType') // fallback
  },
  getUserName: () => {
    if (typeof window === 'undefined') return null
    const currentPath = window.location.pathname
    if (currentPath.includes('/doctor')) {
      return doctorAuth.getUserName()
    }
    return patientAuth.getUserName() || localStorage.getItem('userName') // fallback
  },

  setAuth: (token: string, userId: string, userType: string, userName: string) => {
    // Use appropriate auth based on user type
    if (userType === 'DOCTOR') {
      doctorAuth.setAuth(token, userId, userName)
    } else {
      patientAuth.setAuth(token, userId, userName)
    }
  },

  clearAuth: () => {
    // Clear both for legacy compatibility
    patientAuth.clearAuth()
    doctorAuth.clearAuth()
    if (typeof window === 'undefined') return
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userType')
    localStorage.removeItem('userName')
  },

  isAuthenticated: () => {
    if (typeof window === 'undefined') return false
    const currentPath = window.location.pathname
    if (currentPath.includes('/doctor')) {
      return doctorAuth.isAuthenticated()
    }
    return patientAuth.isAuthenticated() || !!localStorage.getItem('token') // fallback
  },

  logout: () => {
    // Logout from current context
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : ''
    if (currentPath.includes('/doctor')) {
      doctorAuth.logout()
    } else {
      patientAuth.logout()
    }
  }
}