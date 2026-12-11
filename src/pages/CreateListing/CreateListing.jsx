import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { userService } from '@api/services/userServices'
import { advertService } from '@api/services/advertServices'
import character from '@assets/illustrations/listing-character.png'
import ListingPhotos from './ListingPhotos/ListingPhotos'
import ListingPrice from './ListingPrice/ListingPrice'
import ListingDetails from './ListingDetails/ListingDetails'
import ListingSummary from './ListingSummary/ListingSummary'
import ListingContacts from './ListingContacts/ListingContacts'
import './CreateListing.scss'

const GENRES = [
  { value: 'Fantasy', label: 'Фентезі' },
  { value: 'Science_Fiction', label: 'Наукова фантастика' },
  { value: 'Mystery', label: 'Містика / Детектив' },
  { value: 'Thriller_Suspense', label: 'Трилер / Саспенс' },
  { value: 'Horror', label: 'Жахи' },
  { value: 'Romance', label: 'Романтика' },
  { value: 'Historical_Fiction', label: 'Історична проза' },
  { value: 'Westerns', label: 'Вестерни' },
  { value: 'Literary_Fiction', label: 'Художня література' },
  { value: 'Dystopian', label: 'Антиутопія' },
  { value: 'Magical_Realism', label: 'Магічний реалізм' },
  { value: 'Action_Adventure', label: 'Пригоди' },
  { value: 'Biography', label: 'Біографія' },
  { value: 'Autobiography', label: 'Автобіографія' },
  { value: 'Memoir', label: 'Мемуари' },
  { value: 'Self_Help', label: 'Саморозвиток / Психологія' },
  { value: 'True_Crime', label: 'Документальний детектив (True Crime)' },
  { value: 'History', label: 'Історія' },
  { value: 'Science_Technology', label: 'Наука та технології' },
  { value: 'Philosophy', label: 'Філософія' },
  { value: 'Travel_Writing', label: 'Подорожні нотатки' },
  { value: 'Religion_Spirituality', label: 'Релігія та духовність' },
  { value: 'Childrens_Books', label: 'Дитячі книги' },
  { value: 'Middle_Grade', label: 'Книги для підлітків (Middle Grade)' },
  { value: 'Young_Adult', label: 'Молодіжна література (Young Adult)' },
  { value: 'Adult', label: 'Література для дорослих' }
];


const dealTypes = { sell: 'ForSale', exchange: 'Exchange', free: 'Free' }

function CreateListing() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [genre, setGenre] = useState('')
  const [listingType, setListingType] = useState('sell')
  const [price, setPrice] = useState('')
  const [negotiable, setNegotiable] = useState(false)
  const [sellerType, setSellerType] = useState('')
  const [condition, setCondition] = useState('')
  const [photos, setPhotos] = useState([])
  const [contacts, setContacts] = useState({ name: '', email: '', phoneNumber: '', town: '' })
  const [contactsLoading, setContactsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    userService.getContacts().then((data) => {
      if (active) setContacts({
        name: data.name ?? '', email: data.email ?? '',
        phoneNumber: data.phoneNumber ?? '', town: data.town ?? '',
      })
    }).catch(() => {
      if (active) setError('Не вдалося завантажити контакти. Перевірте авторизацію або заповніть їх вручну.')
    }).finally(() => { if (active) setContactsLoading(false) })
    return () => { active = false }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSaving) return
    setError('')

    const amount = Number(price)
    if (!genre || !sellerType || !condition) {
      setError('Оберіть жанр, тип продавця та стан книги')
      return
    }
    if (photos.length < 1) {
      setError('Додайте хоча б одну фотографію')
      return
    }
    if (!contacts.name.trim() || !contacts.phoneNumber.trim() || !contacts.town.trim()) {
      setError('Заповніть контактну особу, телефон та місто')
      return
    }
    if (listingType === 'sell' && (!Number.isFinite(amount) || amount <= 0)) {
      setError('Вкажіть коректну ціну')
      return
    }

    setIsSaving(true)
    try {
      await advertService.create({
        title: title.trim(),
        description: description.trim(),
        price: listingType === 'sell' ? amount : 0,
        isPriceNegotiable: listingType === 'sell' && negotiable,
        town: contacts.town.trim(),
        stateOfUse: condition === 'new' ? 'New' : 'Used',
        advertDealType: dealTypes[listingType],
        sellerType: sellerType === 'business' ? 'Company' : 'Individual',
        genres: [genre],
        images: photos.map((photo) => photo.file),
      })
      navigate('/profile/listings', { replace: true })
    } catch (err) {
      const response = err.response?.data
      setError(response?.detail || response?.title || 'Не вдалося створити оголошення. Спробуйте ще раз.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="create-listing-page">
      <section className="create-listing-hero">
        <img className="create-listing-hero__character" src={character} alt="" />
        <div className="create-listing-hero__text">
          <h1>Створення оголошення</h1>
          <p>Що ти там цікавого додаєш?</p>
        </div>
      </section>
      <form className="listing-form" onSubmit={handleSubmit}>
        <section aria-labelledby="listing-details-heading">
          <h2 id="listing-details-heading" className="listing-form__heading">Опишіть товар детально</h2>
          <div className="listing-form__details">
            <div className="listing-form__field">
              <label htmlFor="listing-title">Вкажіть назву *</label>
              <input id="listing-title" name="title" type="text"
                placeholder={'Наприклад, "Улісс" (так, ми знаємо, що ви його не дочитали 🤭)'}
                value={title} onChange={(e) => setTitle(e.target.value)} minLength={16} maxLength={70}
                aria-describedby="listing-title-hint" required />
              <div className="listing-form__hint">
                <span id="listing-title-hint">Введіть щонайменше 16 символів</span>
                <span>{title.length}/70</span>
              </div>
            </div>
            <div className="listing-form__field">
              <label htmlFor="listing-category">Вкажіть категорію *</label>
              <select id="listing-category" name="category" value={genre} onChange={(e) => setGenre(e.target.value)} required>
                <option value="" disabled>Виберіть категорію</option>
                {GENRES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
          </div>
        </section>
        <ListingPhotos photos={photos} setPhotos={setPhotos} />
        <div className="listing-form__field listing-form__description">
          <label htmlFor="listing-description">Опис товару *</label>
          <textarea id="listing-description" name="description"
            placeholder="Розкажи про стан сторінок та обкладинки. Чи є пошкодження, помітки олівцем або цікаві написи? Це допоможе покупцю швидше прийняти рішення."
            value={description} onChange={(e) => setDescription(e.target.value)}
            minLength={40} maxLength={700} aria-describedby="listing-description-hint" required />
          <div className="listing-form__hint">
            <span id="listing-description-hint">Введіть щонайменше 40 символів</span>
            <span>{description.length}/700</span>
          </div>
        </div>
        <div className="listing-form__conditions">
          <div className="listing-form__price-column">
            <ListingPrice type={listingType} setType={setListingType} price={price} setPrice={setPrice}
              negotiable={negotiable} setNegotiable={setNegotiable} />
            {listingType === 'sell' && <ListingSummary price={price} />}
          </div>
          <ListingDetails sellerType={sellerType} setSellerType={setSellerType}
            condition={condition} setCondition={setCondition} />
        </div>
        <ListingContacts contacts={contacts} setContacts={setContacts} disabled={contactsLoading || isSaving} />
        {contactsLoading && <p role="status">Завантаження контактів...</p>}
        {error && <p className="listing-form__api-error" role="alert">{error}</p>}
        <div className="listing-form__actions">
          <button className="listing-form__button listing-form__button--preview" type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            До початку форми
          </button>
          <button className="listing-form__button listing-form__button--publish"
            type="submit" disabled={isSaving || contactsLoading}>
            {isSaving ? 'Публікація...' : 'Опублікувати'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateListing
