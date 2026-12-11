import logo from '@assets/brand/logo-white.png'
import cart from '@assets/icons/navigation/cart.svg'
import heart from '@assets/icons/navigation/heart.svg'
import user from '@assets/icons/navigation/user-profile-01.svg'

import { authService } from "@api/services/authServices";
import { Link, useLocation } from "react-router-dom";
import './Header.scss'

function Header() {
    const { pathname } = useLocation();
    const isCreateListing = pathname === "/add";
    const isAuthenticated = authService.isAuthenticated();

    return (
        <header
            className={`shop-header ${isCreateListing ? "shop-header--create-listing" : ""
                }`}
        >
            <Link className="logo" to="/" aria-label="Readvia — магазин">
                <img src={logo} alt="Readvia" />
            </Link>

            <nav className="header-menu" aria-label="Основна навігація">
                <button type="button">Book Клуб</button>

                <button type="button" className="active" aria-current="page">
                    Readvia Market
                </button>

                <button type="button">Readvia Блог</button>
            </nav>

            <Link
                className="header-mobile-login"
                to={isAuthenticated ? "/profile" : "/login"}
            >
                <span>{isAuthenticated ? "Кабінет" : "Увійти"}</span>
                <img src={user} alt="" />
            </Link>


            <div className="header-actions">
                <Link to="/profile/orders" aria-label="Мої замовлення">
                    <img src={cart} alt="" />
                </Link>

                <button type="button" aria-label="Обране">
                    <img src={heart} alt="" />
                </button>

                <Link
                    to={isAuthenticated ? "/profile" : "/login"}
                    aria-label="Профіль"
                >
                    <img src={user} alt="" />
                </Link>
            </div>

        </header>
    )
}

export default Header