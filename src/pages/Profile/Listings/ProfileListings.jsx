import { useCallback, useEffect, useRef, useState } from "react";
import EmptyState from "@components/common/EmptyStates/ProfileEmptyState";
import AdvertBookCard from "@components/common/BookCards/AdvertBookCard";
import { advertService } from "@api/services/advertServices";
import "./ProfileListings.scss";

const PAGE_SIZE = 12;
const TABS = [
    { id: "active", title: "Активні", statuses: ["Review", "Active"] },
    { id: "waiting", title: "Очікують продажу", statuses: ["Reserved"] },
    { id: "archive", title: "Архів", statuses: ["Sold", "Hidden", "Rejected"] }
];
const allowedEdit = (status) => !["Sold", "Rejected", "Deleted"].includes(status);
const getError = (error, fallback = "Не вдалося виконати дію") => error?.response?.data?.detail || fallback;
const getDate = value => value ? new Date(value).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }) : "—";

function EditAdvertModal({ advert, saving, saveError, onClose, onSave }) {
    const [form, setForm] = useState({
        title: advert.title ?? "", description: advert.description ?? "", price: advert.price ?? 0,
        isPriceNegotiable: Boolean(advert.isPriceNegotiable), town: advert.town ?? "",
        stateOfUse: advert.stateOfUse ?? "Used", advertDealType: advert.advertDealType ?? "ForSale",
        sellerType: advert.sellerType ?? "Individual", genres: [...(advert.genres ?? [])]
    });
    const [keepImages, setKeepImages] = useState([...(advert.imagesLinks ?? [])]);
    const [newImages, setNewImages] = useState([]);
    const [formError, setFormError] = useState("");
    const update = (name, value) => setForm(f => ({ ...f, [name]: value }));
    const imagesChanged = keepImages.length !== (advert.imagesLinks ?? []).length || newImages.length > 0;

    const submit = (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.description.trim()) return setFormError("Заповніть назву й опис");
        if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) return setFormError("Некоректна ціна");
        if (form.advertDealType === "Free" && Number(form.price) !== 0) return setFormError("Для безкоштовної книги ціна має бути 0");
        if (!form.genres.length) return setFormError("Оберіть хоча б один жанр");
        if (imagesChanged && (keepImages.length + newImages.length < 1 || keepImages.length + newImages.length > 10)) return setFormError("Потрібно від 1 до 10 фото");
        if (newImages.some(f => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 5 * 1024 * 1024)) return setFormError("Фото: JPEG/PNG/WebP, до 5 МБ кожне");
        setFormError("");
        onSave({ ...form, price: Number(form.price), genres: form.genres }, keepImages, newImages, imagesChanged);
    };

    return <div className="profile-listings__overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && !saving) onClose(); }}>
        <div className="profile-listings__dialog" role="dialog" aria-modal="true" aria-label="Редагування оголошення">
            <h2>Редагувати оголошення</h2>
            <form onSubmit={submit} className="profile-listings__form">
                <label>Назва книги<input required maxLength={200} value={form.title} onChange={e => update("title", e.target.value)} /></label>
                <label>Опис<textarea required maxLength={5000} rows={4} value={form.description} onChange={e => update("description", e.target.value)} /></label>
                <label>Ціна (грн)<input type="number" min="0" step="0.01" required value={form.price} onChange={e => update("price", e.target.value)} /></label>
                <label className="profile-listings__check"><input type="checkbox" checked={form.isPriceNegotiable} onChange={e => update("isPriceNegotiable", e.target.checked)} /> Ціна договірна</label>
                <label>Місто<input value={form.town} maxLength={150} onChange={e => update("town", e.target.value)} /></label>
                <label>Стан<select value={form.stateOfUse} onChange={e => update("stateOfUse", e.target.value)}><option value="New">Нова</option><option value="Used">Вживана</option></select></label>
                <label>Тип оголошення<select value={form.advertDealType} onChange={e => update("advertDealType", e.target.value)}><option value="ForSale">Продаж</option><option value="Exchange">Обмін</option><option value="Free">Безкоштовно</option></select></label>
                <label>Продавець<select value={form.sellerType} onChange={e => update("sellerType", e.target.value)}><option value="Individual">Приватна особа</option><option value="Company">Компанія</option></select></label>
                <label>Жанри (значення enum через кому)
                    <input value={form.genres.join(", ")} onChange={e => update("genres", e.target.value.split(",").map(s => s.trim()).filter(Boolean))} placeholder="Fantasy, Romance" />
                </label>
                <fieldset><legend>Поточні фотографії</legend><div className="profile-listings__photos">
                    {(advert.imagesLinks ?? []).map(path => <label key={path} className="profile-listings__photo">
                        <input type="checkbox" checked={keepImages.includes(path)} onChange={e => setKeepImages(current => e.target.checked ? [...current, path] : current.filter(x => x !== path))} />
                        <img src={/^https?:\/\//.test(path) ? path : `${import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ?? ""}${path}`} alt="Фото оголошення" /> Залишити
                    </label>)}
                </div></fieldset>
                <label>Додати фотографії (до 5 МБ)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => setNewImages(Array.from(e.target.files ?? []))} /></label>
                {(formError || saveError) && <p role="alert" className="profile-listings__error">{formError || saveError}</p>}
                <div className="profile-listings__form-actions"><button type="button" disabled={saving} onClick={onClose}>Скасувати</button><button type="submit" disabled={saving}>{saving ? "Збереження..." : "Зберегти"}</button></div>
            </form>
        </div>
    </div>;
}

export default function ProfileListings() {
    const [activeTab, setActiveTab] = useState("active");
    const [listings, setListings] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [busyId, setBusyId] = useState(null);
    const sentinel = useRef(null);
    const requestRef = useRef(false);
    const generationRef = useRef(0);

    const loadPage = useCallback(async (targetPage, reset = false) => {
        if (requestRef.current) return;
        requestRef.current = true;
        const generation = generationRef.current;
        setLoading(true); setError("");
        try {
            const result = await advertService.getMyAdverts(targetPage, PAGE_SIZE);
            if (generation !== generationRef.current) return;
            const rows = result.items ?? [];
            setListings(prev => reset ? rows : [...prev, ...rows.filter(r => !prev.some(p => p.id === r.id))]);
            setPage(targetPage);
            setHasMore(targetPage < (result.totalPages ?? Math.ceil((result.totalCount ?? 0) / PAGE_SIZE)));
        } catch (err) {
            if (generation === generationRef.current) setError(getError(err, "Не вдалося завантажити оголошення"));
        } finally {
            requestRef.current = false;
            if (generation === generationRef.current) setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPage(1, true);
    }, [loadPage]);

    const refresh = async () => {
        generationRef.current += 1;
        setListings([]); setPage(1); setHasMore(true);
      
        await loadPage(1, true);
    };

    useEffect(() => {
        const node = sentinel.current;
        if (!node || !hasMore || loading || error || editing) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !requestRef.current) loadPage(page + 1);
        }, { rootMargin: "250px" });
        observer.observe(node);
        return () => observer.disconnect();
    }, [activeTab, page, hasMore, loading, error, editing, loadPage]);

    const handleEdit = async (id) => {
        setBusyId(id); setError("");
        try {
            const item = await advertService.getById(id);
            if (!allowedEdit(item.status)) throw new Error("Редагування цього оголошення недоступне");
            setSaveError(""); setEditing(item);
        } catch (err) { setError(getError(err, err.message || "Не вдалося відкрити оголошення")); }
        finally { setBusyId(null); }
    };

    const handleSave = async (form, keepImages, newImages, imagesChanged) => {
        setSaving(true); setError(""); setSaveError("");
        try {
            await advertService.update(editing.id, form);
            if (imagesChanged) await advertService.updateImages(editing.id, keepImages, newImages);
            setEditing(null);
            await refresh();
        } catch (err) { setSaveError(getError(err, "Не вдалося зберегти. Частина змін могла бути збережена — перевірте оголошення.")); }
        finally { setSaving(false); }
    };

    const handleStatus = async (id, status) => {
        setBusyId(id); setError("");
        try { await advertService.updateStatus(id, status); await refresh(); }
        catch (err) { setError(getError(err)); }
        finally { setBusyId(null); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Видалити оголошення? Цю дію не можна скасувати.")) return;
        setBusyId(id); setError("");
        try { await advertService.delete(id); await refresh(); }
        catch (err) { setError(getError(err, "Не вдалося видалити оголошення")); }
        finally { setBusyId(null); }
    };

    const tab = TABS.find(t => t.id === activeTab);
    const filtered = listings.filter(x => tab.statuses.includes(x.status));
    const empty = !loading && !error && listings.length === 0 && !hasMore;

    return <section className="profile-listings">
        {error && <div className="profile-listings__error" role="alert">{error} <button type="button" onClick={() => { setError(""); loadPage(page, page === 1); }}>Повторити</button></div>}
        {empty ? <EmptyState title="У вас поки немає оголошень" description="Додайте свою першу книгу та знайдіть для неї нового власника!" /> : <>
            <div className="profile-listings__tabs" role="group" aria-label="Групи оголошень">
                {TABS.map(t => <button key={t.id} type="button" className={`profile-listings__tab ${activeTab === t.id ? "active" : ""}`} aria-pressed={activeTab === t.id} onClick={() => setActiveTab(t.id)}>{t.title} ({listings.filter(x => t.statuses.includes(x.status)).length}{hasMore ? "+" : ""})</button>)}
            </div>
            {filtered.length ? <div className="profile-listings__grid">{filtered.map(x => <AdvertBookCard key={x.id} id={x.id} title={x.title} image={x.imageLink} date={getDate(x.createdAt)} price={x.price} status={x.status} busy={busyId === x.id} onEdit={handleEdit} onStatus={handleStatus} onDelete={handleDelete} />)}</div> : !loading && !hasMore ? <p className="profile-listings__empty">У цій вкладці поки немає оголошень</p> : null}
            {hasMore && <div className="profile-listings__trigger" ref={sentinel} />}
            {loading && <p className="profile-listings__empty">Завантаження...</p>}
        </>}
        {editing && <EditAdvertModal key={editing.id} advert={editing} saving={saving} saveError={saveError} onClose={() => setEditing(null)} onSave={handleSave} />}
    </section>;
}
