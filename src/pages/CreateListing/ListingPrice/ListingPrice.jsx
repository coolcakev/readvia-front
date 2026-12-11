import './ListingPrice.scss'

const listingTypes = [
    { value: 'sell', label: 'Продати' },
    { value: 'exchange', label: 'Обмін' },
    { value: 'free', label: 'Безкоштовно' },
]

function ListingPrice({ type, setType, price, setPrice, negotiable, setNegotiable }) {

    return (
        <section className="listing-price" aria-label="Умови передачі книги">
            <div className="listing-price__types">
                {listingTypes.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        className={
                            type === item.value
                                ? 'listing-price__type listing-price__type--active'
                                : 'listing-price__type'
                        }
                        aria-pressed={type === item.value}
                        onClick={() => setType(item.value)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <input type="hidden" name="listingType" value={type} />

            {type === 'sell' && (
                <>
                    <div className="listing-price__field">
                        <label htmlFor="listing-price">
                            Ціна за 1шт. або комплект *
                        </label>

                        <div className="listing-price__input">
                            <input
                                id="listing-price"
                                name="price"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Вкажіть ціну"
                                value={price}
                                onChange={(event) => setPrice(event.target.value)}
                                required
                            />
                            <span>грн.</span>
                        </div>
                    </div>

                    <label className="listing-price__negotiable">
                        <span>Договірна</span>

                        <input
                            className="listing-price__switch"
                            name="negotiable"
                            type="checkbox"
                            role="switch"
                            checked={negotiable}
                            onChange={(event) => setNegotiable(event.target.checked)}
                        />
                    </label>
                </>
            )}
        </section>
    )
}

export default ListingPrice