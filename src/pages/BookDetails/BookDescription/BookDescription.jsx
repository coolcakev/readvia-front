import reportIcon from '@assets/icons/books/report.svg'
import './BookDescription.scss'

function BookDescription({ condition, genre, description, onReport }) {
  return (
    <section className="book-description" aria-labelledby="book-description-title">
      <div className="book-description__top">
        <div className="book-description__tags">
          <span className="book-description__tag">
            Стан: {condition}
          </span>

          <span className="book-description__tag">
            {genre}
          </span>
        </div>

        <button
          className="book-description__report"
          type="button"
          onClick={onReport}
        >
          <img src={reportIcon} alt="" />
          <span>Поскаржитися на оголошення</span>
        </button>
      </div>

      <h2 id="book-description-title">Опис</h2>
      <p className="book-description__text">{description}</p>
    </section>
  )
}

export default BookDescription