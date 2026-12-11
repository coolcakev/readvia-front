import bannerImage from '@assets/banners/support-banner.png'
import supportCharacter from '@assets/illustrations/support-character.png'
import './SupportBanner.scss'

function SupportBanner({ onSupportClick }) {
  return (
    <section
      className="support-banner"
      aria-label="Підтримка розвитку Readvia"
    >
      <img
        className="support-banner-background"
        src={bannerImage}
        alt=""
      />

      <h2 className="support-banner-title">
        Підтримай розвиток Readvia
      </h2>

      <p className="support-banner-description">
        Ваша підтримка допомагає нам покращувати сервіс
        та боротися за культуру читання.
      </p>

      <button
        className="support-banner-button"
        type="button"
        onClick={onSupportClick}
      >
        Підтримати проект
      </button>
      <img
        className="support-banner-character"
        src={supportCharacter}
        alt=""
      />
    </section>
  )
}

export default SupportBanner