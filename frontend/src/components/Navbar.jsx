import { Link, NavLink } from "react-router-dom";
import { usePhotos } from "./photoStore";

export default function Navbar() {
  const { photos } = usePhotos();

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-2 text-center text-sm font-semibold transition-colors sm:px-4 ${
      isActive
        ? "bg-burgundy-500 text-burgundy-100"
        : "text-burgundy-200 hover:bg-ink-700 hover:text-burgundy-100"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-burgundy-800/60 bg-ink-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-3 sm:flex-row sm:justify-between sm:px-6">
        <Link
          to="/"
          className="whitespace-nowrap font-['Bodoni_Moda',Didot,serif] text-2xl font-medium italic leading-tight text-burgundy-100 sm:text-[1.75rem]"
        >
          lilernestooo{" "}
          <span className="font-normal not-italic text-burgundy-300">PhotoBooth</span>
        </Link>
        <div className="grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:items-center">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/booth" className={linkClass}>
            Booth
          </NavLink>
          <NavLink to="/editor" className={linkClass} aria-disabled={!photos.length}>
            Editor
          </NavLink>
        </div>
      </nav>
    </header>
  );
}