import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './BookGallery.scss'

import { BASE_URL } from '@api/axiosConfig.js';

function BookGallery({ images = [], title = 'Фото книги' }) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) {
    return <div className="book-gallery book-gallery--empty">Фото відсутнє</div>
  }

  const currentIndex = activeIndex % images.length

  function changePhoto(direction) {
    setActiveIndex(
      (current) => (current + direction + images.length) % images.length,
    )
  }

  return (
    <div className="book-gallery" aria-label="Фото оголошення">
      <img
        className="book-gallery__image"
        src={BASE_URL + images[currentIndex]}
        alt={`${title} — фото ${currentIndex + 1}`}
      />

      {images.length > 1 && (
        <>
          <button
            className="book-gallery__arrow book-gallery__arrow--previous"
            type="button"
            aria-label="Попереднє фото"
            onClick={() => changePhoto(-1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>

          <button
            className="book-gallery__arrow book-gallery__arrow--next"
            type="button"
            aria-label="Наступне фото"
            onClick={() => changePhoto(1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  )
}

export default BookGallery