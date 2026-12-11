import { useRef, useState } from 'react'
import imageIcon from '@assets/icons/forms/image-01.svg'
import './ListingPhotos.scss'

function ListingPhotos({ photos, setPhotos }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  async function handlePhotosChange(event) {
    const files = Array.from(event.target.files)
    event.target.value = ''

    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setError('Дозволені формати: JPEG, PNG або WEBP')
      return
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError('Максимальний розмір одного фото — 5 МБ')
      return
    }

    if (photos.length + files.length > 5) {
      setError('Можна додати максимум 5 фото')
      return
    }

    try {
      const selectedPhotos = await Promise.all(
        files.map(
          (file) =>
            new Promise((resolve, reject) => {
              const reader = new FileReader()

              reader.onload = () => {
                resolve({
                  id: crypto.randomUUID(),
                  file,
                  preview: reader.result,
                })
              }

              reader.onerror = () => reject(reader.error)
              reader.readAsDataURL(file)
            }),
        ),
      )

      setPhotos((current) => [...current, ...selectedPhotos].slice(0, 5))
      setError('')
    } catch {
      setError('Не вдалося прочитати фото. Спробуйте ще раз')
    }
  }

  function removePhoto(id) {
    setPhotos((current) => current.filter((photo) => photo.id !== id))
    setError('')
  }

  return (
    <section className="listing-photos" aria-labelledby="listing-photos-heading">
      <h2 id="listing-photos-heading" className="listing-form__heading">
        Фото
      </h2>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handlePhotosChange}
      />

      <div className="listing-photos__grid">
        {Array.from({ length: 5 }, (_, index) => {
          const photo = photos[index]

          return (
            <div className="listing-photos__slot" key={index}>
              {photo ? (
                <>
                  <img
                    className="listing-photos__preview"
                    src={photo.preview}
                    alt={`Фото товару ${index + 1}`}
                  />

                  <button
                    className="listing-photos__remove"
                    type="button"
                    aria-label={`Видалити фото ${index + 1}`}
                    onClick={() => removePhoto(photo.id)}
                  >
                    ×
                  </button>
                </>
              ) : (
                <button
                  className="listing-photos__add"
                  type="button"
                  aria-label="Додати фото товару"
                  onClick={() => inputRef.current.click()}
                >
                  <img src={imageIcon} alt="" />

                  {(index === 0 || index === 2) && (
                    <>
                      <span className="listing-photos__title">
                        Додати фото
                      </span>
                      <span className="listing-photos__hint">
                        можна до 5 штук
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {error && (
        <p className="listing-photos__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default ListingPhotos