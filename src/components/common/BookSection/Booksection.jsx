import { useState, useRef, useEffect, useCallback } from "react";

import arrowIcon from "@assets/icons/navigation/arrow-left-contained-01.svg";
import CatalogBookCard from "@components/common/BookCards/CatalogBookCard";
import "./BookSection.scss";

const PAGE_SIZE = 12;

function BookSection({
    title,
    books,
    mode = "carousel",
    hasMore = false,
    isLoading = false,
    onLoadMore,
    onFavorite,
    onBookClick,
}) {
    const scrollRef = useRef(null);
    const loadMoreRef = useRef(null);

    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

    const items = books ?? [];

    // =========================================
    // CAROUSEL
    // =========================================

    const updateScrollButtons = useCallback(() => {
        const container = scrollRef.current;

        if (!container) return;

        const { scrollLeft, scrollWidth, clientWidth } = container;

        setCanScrollLeft(scrollLeft > 1);
        setCanScrollRight(
            scrollLeft + clientWidth < scrollWidth - 1
        );
    }, []);

    useEffect(() => {
        if (mode !== "carousel") return;

        const container = scrollRef.current;
        if (!container) return;

        updateScrollButtons();

        const observer = new ResizeObserver(updateScrollButtons);
        observer.observe(container);

        return () => observer.disconnect();
    }, [mode, items.length, updateScrollButtons]);

    const scroll = (direction) => {
        const container = scrollRef.current;

        if (!container) return;

        const firstCard = container.querySelector(".catalog-book-card");

        if (!firstCard) return;

        const styles = window.getComputedStyle(container);
        const gap = parseFloat(styles.columnGap) || 0;

        const cardWidth = firstCard.getBoundingClientRect().width;

        container.scrollBy({
            left: direction * (cardWidth + gap),
            behavior: "smooth"
        });
    };

    // =========================================
    // INFINITE SCROLL
    // =========================================

    useEffect(() => {
        if (mode !== "infinite") return;

        const target = loadMoreRef.current;

        if (!target) return;

        if (visibleCount >= items.length && (!hasMore || !onLoadMore)) {
            return;
        }

        if (isLoading) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;

                // Ще є локальні книги
                if (visibleCount < items.length) {
                    setVisibleCount((prev) =>
                        Math.min(prev + PAGE_SIZE, items.length)
                    );
                    return;
                }

                // Локальні книги закінчилися —
                // запитуємо наступну сторінку з API
                if (hasMore && onLoadMore) {
                    onLoadMore();
                }
            },
            {
                rootMargin: "300px",
                threshold: 0
            }
        );

        observer.observe(target);

        return () => observer.disconnect();
    }, [
        mode,
        visibleCount,
        items.length,
        hasMore,
        isLoading,
        onLoadMore
    ]);

    const displayedBooks = mode === "infinite" ? items.slice(0, visibleCount) : items;

    return (
        <section
            className={`book-section book-section--${mode}`}
        >
            <div className="book-section-header">
                {title && <h2>{title}</h2>}

                {mode === "carousel" && items.length > 0 && (
                    <div className="book-section-arrows">
                        <button
                            type="button"
                            aria-label="Попередні книги"
                            disabled={!canScrollLeft}
                            onClick={() => scroll(-1)}
                        >
                            <img src={arrowIcon} alt="" />
                        </button>

                        <button
                            className="next-books"
                            type="button"
                            aria-label="Наступні книги"
                            disabled={!canScrollRight}
                            onClick={() => scroll(1)}
                        >
                            <img src={arrowIcon} alt="" />
                        </button>
                    </div>
                )}
            </div>

            <div
                hidden={displayedBooks.length === 0}
                ref={mode === "carousel" ? scrollRef : null}
                className="book-section-grid"
                onScroll={
                    mode === "carousel"
                        ? updateScrollButtons
                        : undefined
                }
                aria-label={title || "Список книг"}
            >
                {displayedBooks.map((book, index) => (
                    <CatalogBookCard
                        key={book.id ?? index}
                        {...book}
                        onFavorite={onFavorite}
                    />
                ))}
            </div>

            {items.length === 0 && !isLoading && (
                <p className="book-section-empty" role="status">
                    Книг поки немає.
                </p>
            )}

            {mode === "infinite" && (
                <>
                    <div
                        ref={loadMoreRef}
                        className="book-section-load-trigger"
                    />

                    {isLoading && (
                        <p className="book-section-loading">
                            Завантаження книг...
                        </p>
                    )}

                    {visibleCount >= items.length && !hasMore && (
                        <p className="book-section-end">
                            Ви переглянули всі книги
                        </p>
                    )}
                </>
            )}
        </section>
    );
}

export default BookSection;