function EmptyState({ message, children }) {
  return (
    <div className="p-6 text-center text-gris">
      <p>{message}</p>
      {children}
    </div>
  );
}
export default EmptyState;
