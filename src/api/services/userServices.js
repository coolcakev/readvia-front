
import api from '../axiosConfig.js'

export const userService = {
  getMe: async () => {
    const response = await api.get('/users/me')
    return response.data
  },

  updateProfile: async (data) => {
    const response = await api.patch('/users/me', {
      firstName: data.firstName,
      lastName: data.lastName,
      dateOfBirth: data.dateOfBirth,
      phoneNumber: data.phoneNumber,
      town: data.town,
    })

    return response.data
  },

  getContacts: async () => {
    const response = await api.get('/users/me/contacts')
    return response.data
  },
}
