
import api from '../axiosConfig.js'

const appendFiles = (formData, key, files = []) => {
  Array.from(files).forEach((file) => {
    formData.append(key, file)
  })
}

const appendGenres = (formData, genres = []) => {
  genres.forEach((genre, index) => {
    formData.append(`Genres[${index}]`, String(genre))
  })
}

export const advertService = {
  // GET /api/adverts
  getAll: async (page = 1, pageSize = 12) => {
    const response = await api.get('/adverts', {
      params: { page, pageSize },
    })

    return response.data
  },

  // GET /api/adverts/{id}
  getById: async (id) => {
    const response = await api.get(`/adverts/${id}`)
    return response.data
  },

  // GET /api/adverts/my
  getMyAdverts: async (page = 1, pageSize = 12) => {
    const response = await api.get('/adverts/my', {
      params: { page, pageSize },
    })

    return response.data
  },

  // POST /api/adverts
  create: async (data) => {
    const formData = new FormData()

    formData.append('Title', data.title)
    formData.append('Description', data.description)
    formData.append('Price', String(data.price))
    formData.append(
      'IsPriceNegotiable',
      String(data.isPriceNegotiable)
    )
    formData.append('Town', data.town ?? '')
    formData.append('StateOfUse', String(data.stateOfUse))
    formData.append('AdvertDealType', String(data.advertDealType))
    formData.append('SellerType', String(data.sellerType))

    appendGenres(formData, data.genres)
    appendFiles(formData, 'Images', data.images)

    const response = await api.post('/adverts', formData)

    return response.data
  },

  // PUT /api/adverts/{id}
  update: async (id, data) => {
    const response = await api.put(`/adverts/${id}`, {
      title: data.title,
      description: data.description,
      price: data.price,
      isPriceNegotiable: data.isPriceNegotiable,
      town: data.town,
      stateOfUse: data.stateOfUse,
      advertDealType: data.advertDealType,
      sellerType: data.sellerType,
      genres: data.genres,
    })

    return response.data
  },

  // PATCH /api/adverts/{id}/status
  updateStatus: async (id, status) => {
    const response = await api.patch(
      `/adverts/${id}/status`,
      { status }
    )

    return response.data
  },

  // PUT /api/adverts/{id}/images
  updateImages: async (id, keepImages = [], newImages = []) => {
    const formData = new FormData()

    keepImages.forEach((path, index) => {
      formData.append(`KeepImages[${index}]`, path)
    })

    appendFiles(formData, 'NewImages', newImages)

    const response = await api.put(
      `/adverts/${id}/images`,
      formData
    )

    return response.data
  },

  // DELETE /api/adverts/{id}
  delete: async (id) => {
    const response = await api.delete(`/adverts/${id}`)
    return response.data
  },
}
