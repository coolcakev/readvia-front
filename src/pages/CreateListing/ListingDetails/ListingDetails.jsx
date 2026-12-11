import './ListingDetails.scss'

function ListingDetails({ sellerType, setSellerType, condition, setCondition }) {
  return (
    <section
      className="listing-details"
      aria-labelledby="listing-details-title"
    >
      <h2 id="listing-details-title" className="listing-details__heading">
        Додаткова інформація
      </h2>

      <fieldset className="listing-details__group">
        <legend>Приватні чи бізнес *</legend>

        <div className="listing-details__options">
          <label className="listing-details__option">
            <input
              type="radio"
              name="sellerType"
              value="private"
              checked={sellerType === "private"}
              onChange={(e) => setSellerType(e.target.value)}
              required
            />
            <span>Приватна особа</span>
          </label>

          <label className="listing-details__option">
            <input
              type="radio"
              name="sellerType"
              value="business"
              checked={sellerType === "business"}
              onChange={(e) => setSellerType(e.target.value)}
              required
            />
            <span>Бізнес</span>
          </label>
        </div>
      </fieldset>

      <fieldset className="listing-details__group">
        <legend>Вкажіть стан *</legend>

        <div className="listing-details__options">
          <label className="listing-details__option">
            <input
              type="radio"
              name="condition"
              value="used"
              checked={condition === "used"}
              onChange={(e) => setCondition(e.target.value)}
              required
            />
            <span>Вживане</span>
          </label>

          <label className="listing-details__option">
            <input
              type="radio"
              name="condition"
              value="new"
              checked={condition === "new"}
              onChange={(e) => setCondition(e.target.value)}
              required
            />
            <span>Нове</span>
          </label>
        </div>
      </fieldset>
    </section>
  )
}

export default ListingDetails