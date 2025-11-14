export const auth = {
  getToken: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('token')
  },
  getUserId: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('userId')
  },
  getUserType: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('userType')
  },
  getUserName: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('userName')
  },

  setAuth: (token: string, userId: string, userType: string, userName: string) => {
    if (typeof window === 'undefined') return
    localStorage.setItem('token', token)
    localStorage.setItem('userId', userId)
    localStorage.setItem('userType', userType)
    localStorage.setItem('userName', userName)
  },

  clearAuth: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userType')
    localStorage.removeItem('userName')
  },

  isAuthenticated: () => {
    if (typeof window === 'undefined') return false
    return !!localStorage.getItem('token')
  },

  logout: () => {
    auth.clearAuth()
    if (typeof window !== 'undefined') {
      window.location.href = '/'
    }
  }
}