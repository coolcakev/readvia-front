import { Link } from 'react-router-dom'
import bookHeart from '@assets/icons/books/book-heart.svg'
import bookPlaceholder from '@assets/placeholders/book-placeholder.png'
import './BookCards.scss'

function CatalogBookCard({ id, title, price, image, condition, location, date, isFavorite = false, onFavorite }) {
  return (
    <article className="catalog-book-card">
      <Link className="catalog-book-card__image" to={`/books/${id}`}>
        <img src={image || bookPlaceholder} alt={title} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = bookPlaceholder }} />
      </Link>
      <h3 className="catalog-book-card__title"><Link to={`/books/${id}`}>{title}</Link></h3>
      {condition && <span className="catalog-book-card__condition">{condition}</span>}
      <div className="catalog-book-card__bottom">
        <p className="catalog-book-card__location">{[location, date].filter(Boolean).join(' - ')}</p>
        <span className="catalog-book-card__price">{price} грн.</span>
        {/* Обране активуємо після появи Favorites API */}
        {onFavorite && <button className={`catalog-book-card__favorite ${isFavorite ? 'active' : ''}`} type="button" onClick={() => onFavorite(id)} aria-label="Додати в обране"><img src={bookHeart} alt="" /></button>}
      </div>
    </article>
  )
}
export default CatalogBookCard
