import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import searchIcon from '@assets/icons/search/search.svg'
import catalogIcon from '@assets/icons/search/catalog.svg'
import markerIcon from '@assets/icons/search/marker-02.svg'
import logo from '@assets/brand/logo-white.png'
import catIcon from '@assets/placeholders/cat-avatar.png'
import './SearchBar.scss'

function SearchBar({ variant = 'default', className = '', initialQuery = '' }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState(initialQuery)
  const isCompact = variant === 'compact'

  const submitSearch = (e) => {
    e.preventDefault()
    const value = query.trim()
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop')
  }

  return (
    <form className={`search-bar search-bar--${variant} ${className}`} role="search" onSubmit={submitSearch}>
      {!isCompact && <Link className="search-bar__logo" to="/"><img src={logo} alt="Readvia" /></Link>}

      <button className="search-bar__location" type="button" title="Фільтр за містом буде доданий пізніше">
        <img src={markerIcon} alt="" />
        <span>Уся Україна</span>
      </button>

      <div className="search-bar__search">
        <img className="search-bar__icon" src={searchIcon} alt="" />
        <input type="search" aria-label="Пошук книг" placeholder="Хто шукає, той знаходить" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="search-bar__catalog" type="submit">
          <img src={catalogIcon} alt="" />
          <span>Знайти</span>
        </button>
      </div>

      <Link className="search-bar__add" to="/add">Додати оголошення</Link>
      {!isCompact && <Link className="search-bar__profile" to="/profile"><img src={catIcon} alt="Профіль" /></Link>}
    </form>
  )
}
export default SearchBar