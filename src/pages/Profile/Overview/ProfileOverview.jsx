
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { userService } from "@api/services/userServices";

import savedBooksIcon from "@assets/icons/profile/saved-books.svg";
import SupportBanner from "@components/common/SupportBanners/SupportBanner";
import avatar from "@assets/placeholders/cat-avatar.png";

import "./ProfileOverview.scss";

const formatDate = (date) => {
    if (!date) return "Не вказано";

    const [year, month, day] = date.split("-");

    if (!year || !month || !day) {
        return "Не вказано";
    }

    return `${day}.${month}.${year}`;
};

const ProfileOverview = () => {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadProfile = async () => {
            setIsLoading(true);
            setError("");

            try {
                const data = await userService.getMe();

                if (!cancelled) {
                    setProfile(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.detail ||
                        "Не вдалося завантажити профіль"
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, []);

    const handleSupport = () => {
        navigate("/support-project");
    };

    if (isLoading) {
        return (
            <div className="profile-overview">
                <p>Завантаження профілю...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="profile-overview">
                <p className="profile-error">{error}</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="profile-overview">
                <p>Профіль не знайдено</p>
            </div>
        );
    }

    const fullName = [
        profile.firstName,
        profile.lastName
    ]
        .filter(Boolean)
        .join(" ") || profile.name;

    return (
        <div className="profile-overview">

            <section className="profile-overview__info">

                <div className="profile-overview__avatar">
                    <img
                        src={avatar}
                        alt="Аватар користувача"
                    />
                </div>

                <div className="profile-overview__details">
                    <h2>{fullName}</h2>

                    <p>
                        <span>Е-пошта:</span>{" "}
                        {profile.email}
                    </p>

                    <p>
                        <span>Телефон:</span>{" "}
                        {profile.phoneNumber || "Не вказано"}
                    </p>
                </div>

                <div className="profile-overview__statistics">
                    <p className="profile-overview__books">
                        <img src={savedBooksIcon} alt="" />
                        <span>
                            Врятовано книг: 0
                        </span>
                    </p>

                    <p>
                        <span>Дата народження:</span>{" "}
                        {formatDate(profile.dateOfBirth)}
                    </p>
                </div>

                <Link
                    className="profile-overview__edit"
                >
                    <span>Редагувати</span>

                    <span className="profile-overview__edit-icon">
                        <ArrowUpRight size={20} />
                    </span>
                </Link>

            </section>

            <div className="profile-overview__banner">
                <SupportBanner onSupportClick={handleSupport} />
            </div>

        </div>
    );
};

export default ProfileOverview;
