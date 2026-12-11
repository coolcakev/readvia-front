import sortIcon from '@assets/icons/books/arrow-switch-horizontal.svg'
import './ShopFilters.scss'

function ShopFilters({ condition, onConditionChange, sort = 'newest', onSortChange }) {
  const toggleCondition = (value) => {
    onConditionChange(condition === value ? '' : value)
  }

  return (
    <div className="shop-filters">
      <div className="condition-buttons">
        <button type="button" aria-pressed={condition === 'New'} onClick={() => toggleCondition('New')}>
          Нові
        </button>
        <button type="button" aria-pressed={condition === 'Used'} onClick={() => toggleCondition('Used')}>
          Вживані
        </button>
      </div>

      <label className="sort-button">
        <img src={sortIcon} alt="" />
        <select value={sort} onChange={(e) => onSortChange(e.target.value)} aria-label="Сортування книг">
          <option value="newest">Спочатку нові</option>
          <option value="priceAsc">Спочатку дешевші</option>
          <option value="priceDesc">Спочатку дорожчі</option>
          {/* popular додаємо після реалізації ViewCount на бекенді */}
        </select>
      </label>
    </div>
  )
}

export default ShopFilters