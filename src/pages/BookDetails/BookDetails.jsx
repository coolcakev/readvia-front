
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import ShopHero from "@components/common/Shop/ShopHero";
import SearchBar from "@components/common/SearchBar/SearchBar";
import BookGallery from "./BookGallery/BookGallery";
import BookPurchase from "./BookPurchase/BookPurchase";
import BookSeller from "./BookSeller/BookSeller";
import BookDescription from "./BookDescription/BookDescription";
import BookSection from "@components/common/BookSection/BookSection";

import { advertService } from "@api/services/advertServices";
import { catalogService } from "@api/services/catalogServices";
import { toCatalogBook } from "@api/helpers/catalogMapper";

import sellerAvatar from "@assets/placeholders/cat-avatar.png";
import bookPlaceholder from "@assets/placeholders/book-placeholder.png";

import "./BookDetails.scss";

const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (path) => {
    if (!path) return bookPlaceholder;

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    return `${API_ORIGIN}/${path.replace(/^\/+/, "")}`;
};

const formatDate = (date) => {
    if (!date) return "Не вказано";

    return new Date(date).toLocaleDateString("uk-UA", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
};

const CONDITIONS = {
    New: "Нове",
    Used: "Вживане"
};

const GENRES = {
    Fantasy: "Фентезі",
    Science_Fiction: "Наукова фантастика",
    Mystery: "Детектив",
    Thriller_Suspense: "Трилер",
    Horror: "Жахи",
    Romance: "Романтика",
    Historical_Fiction: "Історична проза",
    Action_Adventure: "Пригоди",
    Biography: "Біографія",
    History: "Історія",
    Philosophy: "Філософія",
    Young_Adult: "Підліткова література"
};

function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [advert, setAdvert] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadAdvert = async () => {
            setLoading(true);
            setError("");
            setAdvert(null);

            try {
                if (!id) {
                    throw new Error("Не вказано ID оголошення");
                }

                const data = await advertService.getById(id);

                if (!cancelled) {
                    setAdvert(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.status === 404
                            ? "Оголошення не знайдено"
                            : err.response?.data?.detail ||
                              err.message ||
                              "Не вдалося завантажити книгу"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadAdvert();

        return () => {
            cancelled = true;
        };
    }, [id]);

    useEffect(() => {
        let cancelled = false;

        const loadRecommendations = async () => {
            try {
                const result = await catalogService.search({
                    page: 1,
                    pageSize: 12,
                    sort: "newest"
                });

                if (cancelled) return;

                const books = (result.items ?? [])
                    .filter((item) => item.id !== id)
                    .map(toCatalogBook);

                setRecommendations(books);
            } catch (err) {
                if (!cancelled) {
                    console.error(
                        "Recommendations error:",
                        err
                    );
                    setRecommendations([]);
                }
            }
        };

        loadRecommendations();

        return () => {
            cancelled = true;
        };
    }, [id]);

    const handleBuy = () => {
        if (!advert) return;

        navigate(
            `/checkout?advertId=${encodeURIComponent(advert.id)}`
        );
    };

    const images = advert?.imagesLinks?.length
        ? advert.imagesLinks.map(getImageUrl)
        : [bookPlaceholder];

    const genre = advert?.genres
        ?.map((value) => GENRES[value] ?? value)
        .join(", ") || "Не вказано";

    return (
        <div className="book-details-page">
            <div className="shop-top">
                <ShopHero />

                <div className="book-details-search">
                    <SearchBar variant="compact" />
                </div>
            </div>

            <div className="book-details-content">
                <Link
                    className="book-details-back"
                    to="/shop"
                >
                    <ChevronLeft
                        size={16}
                        aria-hidden="true"
                    />
                    <span>Назад</span>
                </Link>

                {loading && (
                    <p role="status">
                        Завантаження інформації про книгу...
                    </p>
                )}

                {error && (
                    <p role="alert">{error}</p>
                )}

                {!loading && !error && advert && (
                    <div className="book-details-layout">
                        <div className="book-details-layout__main">
                            <BookGallery
                                images={images}
                                title={advert.title}
                            />

                            <BookDescription
                                condition={
                                    CONDITIONS[advert.stateOfUse] ??
                                    advert.stateOfUse
                                }
                                genre={genre}
                                description={advert.description}
                            />
                        </div>

                        <aside className="book-details-layout__sidebar">
                            <BookPurchase
                                title={advert.title}
                                location={
                                    advert.town ||
                                    "Уся Україна"
                                }
                                date={formatDate(advert.createdAt)}
                                price={advert.price}
                                onBuy={handleBuy}
                            />

                            {advert.sellerName && (
                                <BookSeller
                                    name={advert.sellerName}
                                    avatar={sellerAvatar}
                                    status=""
                                    badge=""
                                />
                            )}
                        </aside>
                    </div>
                )}

                {!loading &&
                    !error &&
                    advert &&
                    recommendations.length > 0 && (
                        <div className="book-details-recommendations">
                            <BookSection
                                title="Інші рекомендації"
                                books={recommendations}
                                mode="carousel"
                            />
                        </div>
                    )}
            </div>
        </div>
    );
}

export default BookDetails;
