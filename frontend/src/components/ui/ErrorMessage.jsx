function ErrorMessage({
  message = "Une erreur est survenue. Merci de réessayer.",
}) {
  return (
    <p role="alert" className="p-4 text-erreur">
      {message}
    </p>
  );
}
export default ErrorMessage;
