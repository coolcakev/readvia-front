const apiBase = import.meta.env.VITE_API_URL || '/api'
const backendOrigin = new URL(apiBase, window.location.origin).origin

export const resolveAdvertImage = (path) => {
  if (!path) return null
  try { return new URL(path, `${backendOrigin}/`).href }
  catch { return null }
}

export const toCatalogBook = (advert) => ({
  id: advert.id,
  title: advert.title,
  price: advert.price,
  image: resolveAdvertImage(advert.imageLink),
  condition: advert.stateOfUse === 'New' ? 'Нове' : advert.stateOfUse === 'Used' ? 'Вживане' : null,
  location: advert.town ?? null,
  date: advert.createdAt ? new Date(advert.createdAt).toLocaleDateString('uk-UA') : null,
  isPriceNegotiable: advert.isPriceNegotiable,
})
