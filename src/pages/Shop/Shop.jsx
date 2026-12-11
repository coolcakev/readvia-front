import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ShopHero from '@components/common/Shop/ShopHero'
import SearchBar from '@components/common/SearchBar/SearchBar'
import ShopFilters from '@components/common/Shop/ShopFilters'
import BookSection from '@components/common/BookSection/BookSection'
import SupportBanner from '@components/common/SupportBanners/SupportBanner'
import { catalogService } from '@api/services/catalogServices'
import { toCatalogBook } from '@api/helpers/catalogMapper'
import './Shop.scss'

const PAGE_SIZE = 12

function Shop() {
  const [searchParams] = useSearchParams()
  const search = (searchParams.get('q') || '').trim()
  const [condition, setCondition] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [books, setBooks] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sections, setSections] = useState([])
  const [sectionsLoading, setSectionsLoading] = useState(true)
  const requestId = useRef(0)

  // Новий фільтр завжди починає вибірку з першої сторінки.
  useEffect(() => {
    setPage(1)
    setBooks([])
    setTotalCount(0)
  }, [search, condition, sort])


  useEffect(() => {
    const id = ++requestId.current;


    const loadBooks = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await catalogService.search({
          search,
          stateOfUse: condition,
          sort,
          page,
          pageSize: PAGE_SIZE,
        });

        if (requestId.current !== id) return;

        const next = (result?.items ?? []).map(toCatalogBook);

        setBooks((prev) => {
          if (page === 1) return next;

          const uniqueBooks = new Map(
            [...prev, ...next].map((book) => [
              book.id,
              book
            ])
          );

          return [...uniqueBooks.values()];
        });

        setTotalCount(result?.totalCount ?? next.length);
      } catch (err) {
        if (
          controller.signal.aborted ||
          requestId.current !== id
        ) return;

        console.error("Catalog search error:", err);

        setError(
          err.response?.data?.detail ||
          "Не вдалося завантажити оголошення"
        );
      } finally {
        if (requestId.current === id) {
          setLoading(false);
        }
      }
    };

    loadBooks();

    return () => {
      if (requestId.current === id) {
        requestId.current++;
      }
    };
  }, [search, condition, sort, page]);


  // Добірки формує бекенд: [{ id, title, books: [AdvertShortDto, ...] }].
  // Якщо backend endpoint ще не додано — основний каталог все одно працює.
  useEffect(() => {
    if (search || condition) { setSections([]); setSectionsLoading(false); return }
    let active = true
    setSectionsLoading(true)
    catalogService.getSections()
      .then((result) => {
        if (!active) return
        const raw = Array.isArray(result) ? result : result.sections ?? []
        setSections(raw.map((section) => ({
          id: section.id,
          title: section.title,
          books: (section.books ?? []).map(toCatalogBook),
        })).filter((section) => section.books.length > 0))
      })
      .catch(() => { if (active) setSections([]) })
      .finally(() => { if (active) setSectionsLoading(false) })
    return () => { active = false }
  }, [search, condition])

  const loadMore = useCallback(() => {
    if (!loading && books.length < totalCount) setPage((prev) => prev + 1)
  }, [loading, books.length, totalCount])

  const searchMode = Boolean(search)
  const hasMore = books.length < totalCount
  const showSections = !searchMode && !condition && sections.length > 0
  const listTitle = searchMode
    ? `Ми знайшли ${totalCount} результатів`
    : condition === 'New' ? 'Нові книги' : condition === 'Used' ? 'Вживані книги' : 'Усі оголошення'

  return (
    <div className="shop-page">
      <div className="shop-top">
        <ShopHero />
        <div className="shop-search-position">
          <SearchBar key={search} variant="compact" initialQuery={search} />
        </div>
      </div>
      <main className="shop-content">
        <ShopFilters condition={condition} onConditionChange={setCondition} sort={sort} onSortChange={setSort} />

        {error && <p role="alert" className="shop-error">{error}</p>}
        {loading && books.length === 0 && <p role="status">Завантаження оголошень...</p>}

        {!loading && !error && books.length === 0 && (
          <div className="shop-empty" role="status">
            <h2>Книг поки не знайдено</h2>
            <p>Спробуйте змінити пошуковий запит або фільтри.</p>
          </div>
        )}

        {searchMode && !loading && !error && books.length > 0 && (
          <div className="shop-search-summary">
            <h2>
              Результати пошуку: «{search}»
            </h2>

            <p>
              Знайдено оголошень: {totalCount}
            </p>
          </div>
        )}

        {showSections && sections.map((section) => (
          <BookSection key={section.id} title={section.title} books={section.books} mode="carousel" />
        ))}

        {!showSections && (books.length > 0 || (!loading && !error && !searchMode && !sectionsLoading)) && (
          <BookSection
            key={`${search}-${condition}-${sort}`}
            title={listTitle}
            books={books}
            mode="infinite"
            isLoading={loading}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        )}

        {showSections && <BookSection key="all-books" title="Усі оголошення" books={books} mode="infinite" isLoading={loading} hasMore={hasMore} onLoadMore={loadMore} />}
        <SupportBanner />
      </main>
    </div>
  )
}
export default Shop
