import './ListingContacts.scss'

function ListingContacts({ contacts, setContacts, disabled = false }) {
  const handleChange = (event) => {
    const { name, value } = event.target
    setContacts((current) => ({ ...current, [name]: value }))
  }

  return (
    <section className="listing-contacts" aria-labelledby="listing-contacts-title">
      <h2 id="listing-contacts-title">Ваші контактні дані</h2>
      <div className="listing-contacts__grid">
        <div className="listing-contacts__field">
          <label htmlFor="listing-contact-name">Контактна особа *</label>
          <input id="listing-contact-name" name="name" type="text" autoComplete="name"
            placeholder="Вкажіть ім’я контактної особи" value={contacts.name}
            onChange={handleChange} disabled={disabled} required />
        </div>
        <div className="listing-contacts__field">
          <label htmlFor="listing-contact-phone">Номер телефону *</label>
          <input id="listing-contact-phone" name="phoneNumber" type="tel" autoComplete="tel"
            placeholder="Вкажіть номер телефону" value={contacts.phoneNumber}
            onChange={handleChange} disabled={disabled} required />
        </div>
        <div className="listing-contacts__field">
          <label htmlFor="listing-contact-city">Місцезнаходження *</label>
          <input id="listing-contact-city" name="town" type="text" autoComplete="address-level2"
            placeholder="Вкажіть місто" value={contacts.town}
            onChange={handleChange} disabled={disabled} required />
        </div>
      </div>
    </section>
  )
}

export default ListingContacts
