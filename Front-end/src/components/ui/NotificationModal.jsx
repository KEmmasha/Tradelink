import { LuCheckCircle, LuX } from "react-icons/lu";

function NotificationModal({
  title,
  message,
  type = "success",
  onClose,
}) {
  return (
    <div className="notification-overlay">
      <div className="notification-modal">

        <button
          className="notification-close"
          onClick={onClose}
        >
          <LuX />
        </button>


        <div
          className={`notification-icon ${type}`}
        >
          <LuCheckCircle />
        </div>


        <h2>{title}</h2>

        <p>{message}</p>


        <button
          className="notification-btn"
          onClick={onClose}
        >
          Continue
        </button>

      </div>
    </div>
  );
}

export default NotificationModal;