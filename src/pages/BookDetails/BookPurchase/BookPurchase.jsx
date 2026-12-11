import bookHeart from '@assets/icons/books/book-heart.svg'
import './BookPurchase.scss'

function BookPurchase({
  title,
  location,
  date,
  price,
  isFavorite = false,
  onFavorite,
  onBuy,
}) {
  return (
    <section className="book-purchase" aria-label="Інформація про книгу">
      <div className="book-purchase__top">
        <h1>{title}</h1>

        <button
          className={`book-purchase__favorite ${isFavorite ? 'active' : ''}`}
          type="button"
          aria-label={isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
          aria-pressed={isFavorite}
          onClick={onFavorite}
        >
          <img src={bookHeart} alt="" />
        </button>
      </div>

      <p className="book-purchase__meta">
        {[location, date].filter(Boolean).join(' - ')}
      </p>

      <p className="book-purchase__price">
        <span>{price}</span>
        <span className="book-purchase__currency">грн</span>
      </p>

      <button
        className="book-purchase__buy"
        type="button"
        onClick={onBuy}
      >
        Купити
      </button>
    </section>
  )
}

export default BookPurchase