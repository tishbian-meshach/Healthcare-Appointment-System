export const auth = {
  getToken: () => localStorage.getItem('token'),
  getUserId: () => localStorage.getItem('userId'),
  getUserType: () => localStorage.getItem('userType'),
  getUserName: () => localStorage.getItem('userName'),

  setAuth: (token: string, userId: string, userType: string, userName: string) => {
    localStorage.setItem('token', token)
    localStorage.setItem('userId', userId)
    localStorage.setItem('userType', userType)
    localStorage.setItem('userName', userName)
  },

  clearAuth: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userType')
    localStorage.removeItem('userName')
  },

  isAuthenticated: () => !!localStorage.getItem('token'),

  logout: () => {
    auth.clearAuth()
    window.location.href = '/'
  }
}