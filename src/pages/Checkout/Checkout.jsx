import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import SearchBar from "@components/common/SearchBar/SearchBar";
import bookPlaceholder from "@assets/placeholders/book-placeholder.png";
import { advertService } from "@api/services/advertServices";
import { orderService } from "@api/services/orderServices";
import { userService } from "@api/services/userServices";
import { authService } from "@api/services/authServices";

import "./Checkout.scss";

const DELIVERY_OPTIONS = [
    {
        id: "nova-poshta",
        name: "Нова пошта",
        description: "Доставка 1-2 дні"
    },
    {
        id: "ukrposhta",
        name: "Укрпошта",
        description: "Доставка 3-5 днів (дешевше)"
    }
];

const getImageUrl = (path) => {
    if (!path) return bookPlaceholder;
    if (/^https?:\/\//i.test(path)) return path;
    const origin = (import.meta.env.VITE_API_URL || "/api").replace(/\/api\/?$/, "");
    return `${origin}/${path.replace(/^\/+/, "")}`;
};

function Checkout() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const advertId = searchParams.get("advertId");
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const submittingRef = useRef(false);

    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        delivery: "nova-poshta",
        city: "",
        branch: ""
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        let active = true;
        const load = async () => {
            setLoading(true);
            setLoadError("");
            setOrder(null);
            if (!advertId) {
                setLoadError("Не вказано оголошення для замовлення.");
                setLoading(false);
                return;
            }
            if (!authService.isAuthenticated()) {
                navigate("/login", { replace: true });
                return;
            }
            try {
                const [advert, contacts] = await Promise.all([
                    advertService.getById(advertId),
                    userService.getContacts().catch(() => null)
                ]);
                if (!active) return;
                if (advert.status !== "Active") {
                    setLoadError("Ця книга більше недоступна для замовлення.");
                    return;
                }
                if (advert.userId === sessionStorage.getItem("userId")) {
                    setLoadError("Не можна замовити власне оголошення.");
                    return;
                }
                setOrder({
                    id: advert.id,
                    title: advert.title,
                    image: getImageUrl(advert.imagesLinks?.[0]),
                    price: Number(advert.price),
                });
                if (contacts) {
                    setForm(prev => ({
                        ...prev,
                        fullName: prev.fullName || contacts.name || "",
                        phone: prev.phone || contacts.phoneNumber || "",
                        city: prev.city || contacts.town || ""
                    }));
                }
            } catch (error) {
                if (!active) return;
                setLoadError(error.response?.status === 404
                    ? "Оголошення не знайдено."
                    : error.response?.data?.detail || "Не вдалося завантажити книгу.");
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => { active = false; };
    }, [advertId, navigate]);

    // Наразі бекенд зберігає тільки ціну книги — без доставки та комісії.
    const total = order?.price ?? 0;

    const selectedDelivery = DELIVERY_OPTIONS.find(
        (option) => option.id === form.delivery
    );

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: ""
        }));
    };

    const handleDeliveryChange = (delivery) => {
        setForm((prev) => ({
            ...prev,
            delivery,
            branch: ""
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!form.fullName.trim()) {
            newErrors.fullName = "Введіть ім'я та прізвище";
        }

        if (!/^\+?[0-9\s()-]{10,20}$/.test(form.phone.trim())) {
            newErrors.phone = "Введіть коректний номер телефону";
        }

        if (!form.city.trim()) {
            newErrors.city = "Введіть місто";
        }

        if (!form.branch.trim()) {
            newErrors.branch = "Вкажіть відділення або поштомат";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!order || submittingRef.current || loading) return;
        if (!validateForm()) return;
        if (!authService.isAuthenticated()) {
            navigate("/login");
            return;
        }
        submittingRef.current = true;
        setSubmitting(true);
        setSubmitError("");
        try {
            const createdOrder = await orderService.create(order.id);
            // API поки приймає тільки advertId. Контакти й доставку НЕ зберігає.
            navigate("/profile/orders", {
                replace: true,
                state: { createdOrderNumber: createdOrder.orderNumber }
            });
        } catch (err) {
            setSubmitError(err.response?.status === 409
                ? "Цю книгу вже зарезервовано або продано."
                : err.response?.data?.detail || "Не вдалося оформити замовлення.");
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    return (
        <div className="checkout-page">
            <div className="checkout-search">
                <div className="checkout-search-inner">
                    <SearchBar variant="default" />
                </div>
            </div>

            <div className="checkout-container">
                <h1 className="checkout-title">
                    Оформлення замовлення
                </h1>

                <div className="checkout-divider" />
                {loading && <p role="status">Завантаження книги...</p>}
                {loadError && <p role="alert" className="checkout-field__error">{loadError}</p>}
                {!loading && !loadError && order && (

                <form
                    id="checkout-form"
                    className="checkout-layout"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <div className="checkout-main">

                        {/* CONTACTS */}
                        <section className="checkout-section">
                            <div className="checkout-section__heading">
                                <span className="checkout-section__number">
                                    1
                                </span>
                                <h2>Контактні дані</h2>
                            </div>

                            <div className="checkout-fields-row">
                                <div className="checkout-field">
                                    <label htmlFor="checkout-fullname">
                                        Ім'я та Прізвище
                                    </label>

                                    <input
                                        id="checkout-fullname"
                                        type="text"
                                        name="fullName"
                                        placeholder="Василь Петик"
                                        autoComplete="name"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.fullName}
                                    />

                                    {errors.fullName && (
                                        <span className="checkout-field__error">
                                            {errors.fullName}
                                        </span>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label htmlFor="checkout-phone">
                                        Номер телефону
                                    </label>

                                    <input
                                        id="checkout-phone"
                                        type="tel"
                                        name="phone"
                                        placeholder="+38 099 123 45 67"
                                        autoComplete="tel"
                                        value={form.phone}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.phone}
                                    />

                                    {errors.phone && (
                                        <span className="checkout-field__error">
                                            {errors.phone}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* DELIVERY */}
                        <section className="checkout-section">
                            <div className="checkout-section__heading">
                                <span className="checkout-section__number">
                                    2
                                </span>
                                <h2>Доставка</h2>
                            </div>

                            <div className="checkout-delivery-options">
                                {DELIVERY_OPTIONS.map((option) => (
                                    <label
                                        key={option.id}
                                        className={`checkout-delivery-option ${form.delivery === option.id
                                            ? "checkout-delivery-option--active"
                                            : ""
                                            }`}
                                    >
                                        <div>
                                            <strong>{option.name}</strong>
                                            <span>{option.description}</span>
                                        </div>

                                        <input
                                            type="radio"
                                            name="delivery"
                                            value={option.id}
                                            checked={form.delivery === option.id}
                                            onChange={() =>
                                                handleDeliveryChange(option.id)
                                            }
                                        />
                                    </label>
                                ))}
                            </div>

                            <div className="checkout-delivery-fields">
                                <div className="checkout-field">
                                    <label htmlFor="checkout-city">
                                        Місто
                                    </label>

                                    <input
                                        id="checkout-city"
                                        type="text"
                                        name="city"
                                        autoComplete="address-level2"
                                        value={form.city}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.city}
                                    />

                                    {errors.city && (
                                        <span className="checkout-field__error">
                                            {errors.city}
                                        </span>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label htmlFor="checkout-branch">
                                        Відділення або поштомат
                                    </label>

                                    <input
                                        id="checkout-branch"
                                        type="text"
                                        name="branch"
                                        placeholder={`Відділення ${selectedDelivery?.name || ""}`}
                                        value={form.branch}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.branch}
                                    />

                                    {errors.branch && (
                                        <span className="checkout-field__error">
                                            {errors.branch}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* PAYMENT */}
                        <section className="checkout-section">
                            <div className="checkout-section__heading">
                                <span className="checkout-section__number">
                                    3
                                </span>
                                <h2>Оплата</h2>
                            </div>

                            <div className="checkout-payment-option">
                                <ShieldCheck
                                    className="checkout-payment-option__icon"
                                    size={30}
                                    strokeWidth={2.2}
                                />

                                <div className="checkout-payment-option__content">
                                    <strong>
                                        Оплата поки недоступна
                                    </strong>

                                    <p>
                                        Зараз ви створюєте замовлення без оплати.
                                        Інтеграцію платіжного сервісу додамо пізніше.
                                    </p>
                                </div>


                            </div>
                        </section>
                    </div>

                    {/* ORDER SUMMARY */}
                    <aside className="checkout-summary">
                        <h2>Ваше замовлення</h2>

                        <div className="checkout-summary__product">
                            <img src={order.image} alt={order.title} />

                            <div className="checkout-summary__product-info">
                                <p>«{order.title}»</p>


                            </div>
                        </div>

                        <div className="checkout-summary__divider" />

                        <div className="checkout-summary__prices">
                            <div>
                                <span>Вартість книги</span>
                                <span>{order.price} ₴</span>
                            </div>


                            <div>
                                <span>
                                    Доставка ({selectedDelivery?.name})
                                </span>

                                <small>за тарифами пошти</small>
                            </div>
                        </div>

                        <div className="checkout-summary__divider" />

                        <div className="checkout-summary__total">
                            <strong>Вартість книги (без доставки)</strong>
                            <strong>{total} ₴</strong>
                        </div>

                        {submitError && <p role="alert" className="checkout-field__error">{submitError}</p>}
                        <button
                            className="checkout-summary__submit"
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting ? "Створюємо замовлення..." : "Підтвердити замовлення"}
                        </button>

                        <p className="checkout-summary__terms">
                            Зараз API зберігає лише книгу й покупця. Дані доставки та контакти з цієї форми ще не передаються в замовлення.
                        </p>
                        <p className="checkout-summary__terms">
                            Натискаючи кнопку, ви погоджуєтеся з умовами
                            використання маркетплейсу Readvia.
                        </p>
                    </aside>
                </form>
                )}
            </div>
        </div>
    );
}

export default Checkout;