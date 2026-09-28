import {
  LuCircleCheck,
  LuCircleAlert,
  LuX,
} from "react-icons/lu";

function AppModal({
  type = "success",
  title,
  message,
  buttonText = "Continue",
  onClose,
}) {

  const icons = {
  success: <LuCircleCheck />,
  error: <LuCircleAlert />,
  warning: <LuCircleAlert />,
};


  return (
    <div className="app-modal-overlay">

      <div className="app-modal">

        <button
          className="app-modal-close"
          onClick={onClose}
        >
          <LuX />
        </button>


        <div className={`app-modal-icon ${type}`}>
          {icons[type]}
        </div>


        <h2>{title}</h2>

        <p>
          {message}
        </p>


        <button
          className="app-modal-btn"
          onClick={onClose}
        >
          {buttonText}
        </button>

      </div>

    </div>
  );
}


export default AppModal;