import { useState } from "react";
import { EllipsisVertical } from "lucide-react";
import bookPlaceholder from "@assets/placeholders/book-placeholder.png";
import "./BookCards.scss";

const imageUrl = (url) => {
    if (!url) return bookPlaceholder;
    if (/^https?:\/\//i.test(url)) return url;
    const base = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ?? "";
    return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
};

export default function AdvertBookCard({ id, title, image, condition, date, price, status, busy = false, onEdit, onStatus, onDelete }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const actions = {
        Active: [{ value: "Reserved", label: "Зарезервувати" }, { value: "Sold", label: "Позначити проданим" }, { value: "Hidden", label: "Приховати" }],
        Reserved: [{ value: "Active", label: "Знову активувати" }, { value: "Sold", label: "Позначити проданим" }, { value: "Hidden", label: "Приховати" }],
        Hidden: [{ value: "Active", label: "Активувати" }]
    }[status] ?? [];
    const statusTitles = { Review: "На розгляді", Active: "Активне", Reserved: "Зарезервовано", Sold: "Продано", Hidden: "Приховано", Rejected: "Відхилено", Deleted: "Видалено" };

    return (
        <article className="advert-book-card">
            <div className="advert-book-card__image">
                <img src={imageUrl(image)} alt={title} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = bookPlaceholder; }} />
            </div>
            <div className="advert-book-card__content">
                <div className="advert-book-card__top">
                    <div className="advert-book-card__info">
                        <h3 className="advert-book-card__title">Книга «{title}»</h3>
                        {condition && <p>Стан: {condition}</p>}
                        <p>Додано: {date}</p>
                    </div>
                    <div className="advert-book-card__right">
                        <span className="advert-book-card__status">{statusTitles[status] ?? status}</span>
                        <span className="advert-book-card__price">{Number(price).toLocaleString("uk-UA")} грн.</span>
                    </div>
                </div>
                <div className="advert-book-card__bottom">
                    <div className="advert-book-card__actions">
                        <button className="advert-book-card__edit" type="button" disabled={busy || ["Sold", "Rejected", "Deleted"].includes(status)} onClick={() => onEdit?.(id)}>Редагувати</button>
                        <div className="advert-book-card__menu-wrapper">
                            <button className="advert-book-card__more" type="button" disabled={busy} aria-label="Додаткові дії" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}><EllipsisVertical size={18} /></button>
                            {menuOpen && <div className="advert-book-card__menu">
                                {actions.map(action => <button key={action.value} type="button" onClick={() => { setMenuOpen(false); onStatus?.(id, action.value); }}>{action.label}</button>)}
                                {status !== "Reserved" && <button type="button" onClick={() => { setMenuOpen(false); onDelete?.(id); }}>Видалити</button>}
                                {actions.length === 0 && status === "Reserved" && <span>Немає доступних дій</span>}
                            </div>}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
