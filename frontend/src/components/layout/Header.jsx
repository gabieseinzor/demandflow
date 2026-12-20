import useAuth from "../../hooks/useAuth";
import { roleLabels } from "../../labels";

// barre du haut : affiche l'utilisateur connecté
function Header() {
  const { user } = useAuth();

  // initiales : première lettre du prénom + première lettre du nom
  const initials = user.firstName[0] + user.lastName[0];

  return (
    <header className="flex h-20 items-center justify-end border-b border-gris bg-white px-10">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-900"
        >
          {initials}
        </span>
        <div>
          <p className="font-medium text-black">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-sm text-neutre">{roleLabels[user.role]}</p>
        </div>
      </div>
    </header>
  );
}
export default Header;
