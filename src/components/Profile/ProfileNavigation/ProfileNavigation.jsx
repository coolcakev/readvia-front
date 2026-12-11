import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "@api/services/authServices";
import accountIcon from "@assets/icons/profile/account.svg";
import ordersIcon from "@assets/icons/profile/orders.svg";
import listingsIcon from "@assets/icons/profile/listings.svg";
import wishlistIcon from "@assets/icons/navigation/heart.svg";
import supportIcon from "@assets/icons/profile/support.svg";
import logoutIcon from "@assets/icons/profile/logout.svg";

import "./ProfileNavigation.scss";

const menuItems = [
    {
        title: "Особистий кабінет",
        path: "/profile",
        icon: accountIcon
    },
    {
        title: "Мої замовлення",
        path: "/profile/orders",
        icon: ordersIcon
    },
    {
        title: "Мої оголошення",
        path: "/profile/listings",
        icon: listingsIcon
    },
    {
        title: "Список бажань",
        disabled: true,
        icon: wishlistIcon
    },
    {
        title: "Служба підтримки",
        disabled: true,
        icon: supportIcon
    }
];


const ProfileNavigation = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate("/login", { replace: true });
    };

    return (
        <nav
            className="profile-navigation"
            aria-label="Навігація особистого кабінету"
        >
            {menuItems.map(({ title, path, icon, disabled }) =>
                disabled ? (
                    <div
                        key={title}
                        className="profile-nav-item profile-nav-item--disabled"
                        aria-disabled="true"
                        title="Скоро буде доступно"
                    >
                        <img
                            className="profile-nav-icon"
                            src={icon}
                            alt=""
                        />
                        <span>{title}</span>
                    </div>
                ) : (
                    <NavLink
                        key={title}
                        to={path}
                        end={path === "/profile"}
                        className={({ isActive }) =>
                            `profile-nav-item${isActive ? " active" : ""}`
                        }
                    >
                        <img
                            className="profile-nav-icon"
                            src={icon}
                            alt=""
                        />
                        <span>{title}</span>
                    </NavLink>
                )
            )}

            <button
                type="button"
                className="profile-nav-item profile-logout"
                onClick={handleLogout}
            >
                <img
                    className="profile-nav-icon"
                    src={logoutIcon}
                    alt=""
                />
                <span>Вихід</span>
            </button>
        </nav>
    );
};


export default ProfileNavigation;