import './ListingSummary.scss'

function ListingSummary({ price }) {
  const amount = Number(price)
  const hasPrice = Number.isFinite(amount) && amount > 0

  const commission = hasPrice
    ? Math.min(Math.round((amount * 0.05 + 20) * 100) / 100, 399)
    : 0

  const total = Math.max(0, amount - commission)

  function formatMoney(value) {
    return `${value.toLocaleString('uk-UA', {
      maximumFractionDigits: 2,
    })} грн.`
  }

  return (
    <section className="listing-summary" aria-labelledby="listing-summary-title">
      <h2 id="listing-summary-title">Ви отримаєте</h2>

      <div className="listing-summary__product">
        <span>Товар</span>
        <span>{hasPrice ? formatMoney(amount) : '—'}</span>
      </div>

      <div className="listing-summary__commission">
        <div className="listing-summary__row">
          <span className="listing-summary__label">
            <span className="listing-summary__icon" aria-hidden="true">
              !
            </span>
            Комісія
          </span>

          <span>{hasPrice ? `−${formatMoney(commission)}` : '—'}</span>
        </div>

        <p>5% + 20 грн. (не більше 399 грн)</p>
      </div>

      <p className="listing-summary__note">
        При післяплаті комісія списується з вашого балансу.
        Якщо покупець не забере товар — ми автоматично повернемо комісію.
      </p>

      <div className="listing-summary__total">
        <span>Разом</span>
        <span>{hasPrice ? formatMoney(total) : '—'}</span>
      </div>
    </section>
  )
}

export default ListingSummary