import emptyCat from "@assets/illustrations/any-orders-cat.png";
import "./ProfileEmptyState.scss";

function ProfileEmptyState({ title, description }) {
    return (
        <div className="empty-state">
            <img
                src={emptyCat}
                alt="Котик без книжок"
                className="empty-state__image"
            />

            <div className="empty-state__divider" />

            <h3 className="empty-state__title">
                {title}
            </h3>

            <p className="empty-state__description">
                {description}
            </p>
        </div>
    );
}

export default ProfileEmptyState;