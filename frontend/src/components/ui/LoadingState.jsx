function LoadingState({ message = "Chargement en cours…" }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 p-6 text-gris"
    >
      <span className="loading loading-spinner" aria-hidden="true"></span>
      {message}
    </div>
  );
}
export default LoadingState;
