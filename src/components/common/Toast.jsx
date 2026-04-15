function Toast({ toast }) {
  if (!toast.visible) {
    return null;
  }

  return (
    <div className={`toast ${toast.type}`} role="alert" aria-live="polite">
      {toast.message}
    </div>
  );
}

export default Toast;
