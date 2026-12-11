
import { useCallback, useEffect, useRef, useState } from "react";

import EmptyState from "@components/common/EmptyStates/ProfileEmptyState";
import OrderBookCard from "@components/common/BookCards/OrderBookCard";
import bookPlaceholder from "@assets/placeholders/book-placeholder.png";

import { orderService } from "@api/services/orderServices";

import "./ProfileOrders.scss";

const PAGE_SIZE = 12;

const ORDER_STATUSES = {
    Processing: "Обробляється",
    Confirmed: "Підтверджено",
    Shipped: "В дорозі",
    Delivered: "Доставлено",
    Cancelled: "Скасовано"
};

const formatDate = (date) => {
    if (!date) return "Не вказано";

    return new Date(date).toLocaleDateString("uk-UA", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
};

const getImageUrl = (imageLink) => {
    if (!imageLink) return bookPlaceholder;

    if (/^https?:\/\//i.test(imageLink)) {
        return imageLink;
    }

    const apiUrl = import.meta.env.VITE_API_URL || "/api";
    const baseUrl = apiUrl.replace(/\/api\/?$/, "");

    return `${baseUrl}${imageLink.startsWith("/") ? "" : "/"}${imageLink}`;
};

function ProfileOrders() {
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const loadingRef = useRef(false);
    const triggerRef = useRef(null);

    const loadOrders = useCallback(async (pageNumber) => {
        if (loadingRef.current) return;

        loadingRef.current = true;
        setIsLoading(true);
        setError("");

        try {
            const result = await orderService.getMyOrders(
                pageNumber,
                PAGE_SIZE
            );

            const newOrders = result.items ?? [];

            setOrders((prev) =>
                pageNumber === 1
                    ? newOrders
                    : [
                        ...prev,
                        ...newOrders.filter(
                            (order) =>
                                !prev.some((x) => x.id === order.id)
                        )
                    ]
            );

            setPage(pageNumber);

            const totalPages =
                result.totalPages ??
                Math.ceil((result.totalCount ?? 0) / PAGE_SIZE);

            setHasMore(pageNumber < totalPages);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Не вдалося завантажити замовлення"
            );
        } finally {
            loadingRef.current = false;
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrders(1);
    }, [loadOrders]);

    useEffect(() => {
        if (!hasMore || isLoading || error) return;

        const element = triggerRef.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !loadingRef.current) {
                    loadOrders(page + 1);
                }
            },
            { rootMargin: "250px" }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, [page, hasMore, isLoading, error, loadOrders]);

    const handleRetry = () => {
        loadOrders(orders.length === 0 ? 1 : page + 1);
    };

    return (
        <section className="profile-orders">
            {error && (
                <div className="profile-orders__error" role="alert">
                    <p>{error}</p>
                    <button type="button" onClick={handleRetry}>
                        Повторити
                    </button>
                </div>
            )}

            {!isLoading && !error && orders.length === 0 && (
                <EmptyState
                    title="У вас поки немає замовлень"
                    description="Ваш кошик сумує без книжок. Час це виправити!"
                />
            )}

            {orders.length > 0 && (
                <div className="profile-orders__grid">
                    {orders.map((order) => (
                        <OrderBookCard
                            key={order.id}
                            id={order.id}
                            orderNumber={order.orderNumber}
                            image={getImageUrl(order.imageLink)}
                            status={
                                ORDER_STATUSES[order.status] ??
                                order.status
                            }
                            date={formatDate(order.createdAt)}
                        />
                    ))}
                </div>
            )}

            {hasMore && (
                <div
                    ref={triggerRef}
                    className="profile-orders__load-trigger"
                />
            )}

            {isLoading && (
                <p className="profile-orders__loading">
                    Завантаження замовлень...
                </p>
            )}
        </section>
    );
}

export default ProfileOrders;
