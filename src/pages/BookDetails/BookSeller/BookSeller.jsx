import './BookSeller.scss'

function BookSeller({ name, avatar, status, badge }) {
  return (
    <section className="book-seller" aria-label="Продавець">
      <img
        className="book-seller__avatar"
        src={avatar}
        alt=""
      />

      <div className="book-seller__info">
        <div className="book-seller__top">
          <p className="book-seller__name">{name}</p>

          {badge && (
            <span className="book-seller__badge">
              {badge}
            </span>
          )}
        </div>

        <p className="book-seller__status">{status}</p>
      </div>
    </section>
  )
}

export default BookSeller