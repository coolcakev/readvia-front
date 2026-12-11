import "./BookCards.scss";

const statusClasses = {
    "В дорозі": "transit",
    "Доставлено": "delivered",
    "Отримано": "delivered",
    "Скасовано": "cancelled",
    "Обробляється": "processing"
};

function OrderBookCard({
    id,
    orderNumber,
    image,
    status = "В дорозі",
    date,
    onClick
}) {
    return (
        <article
            className="order-book-card"
            onClick={() => onClick?.(id)}
        >
            <div className="order-book-card__image">
                <img src={image} alt={`Замовлення № ${orderNumber}`} />
            </div>

            <p className="order-book-card__number">
                № {orderNumber}
            </p>

            <div className="order-book-card__bottom">
                <span
                    className={`order-book-card__status order-book-card__status--${statusClasses[status] ?? "processing"
                        }`}
                >
                    {status}
                </span>

                <span className="order-book-card__date">
                    {date}
                </span>
            </div>
        </article>
    );
}

export default OrderBookCard;