import api from '@api/axiosConfig.js'

export const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', {
      name: data.name,
      email: data.email,
      password: data.password,
    })

    return response.data
  },

  login: async (data) => {
    const response = await api.post('/auth/login', {
      email: data.email,
      password: data.password,
    })

    return response.data
  },

  googleLogin: async (idToken) => {
    const response = await api.post('/auth/google', { idToken })
    return response.data
  },

  logout: () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('userId')

    window.dispatchEvent(new Event("auth-change"));
  },

  saveSession: (data) => {
    sessionStorage.setItem('accessToken', data.accessToken)
    sessionStorage.setItem('userId', data.userId)

    window.dispatchEvent(new Event("auth-change"));
  },

  isAuthenticated: () => {
    return Boolean(sessionStorage.getItem('accessToken'))
  },
  getMyById: async (id) => {
    const response = await api.get(`/adverts/my/${id}`);
    return response.data;
  },
}
