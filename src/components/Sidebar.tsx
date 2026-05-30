import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div
      className="
        w-64
        h-screen
        bg-slate-900
        text-white
        p-5
      "
    >
      <h2
        className="
          text-2xl
          font-bold
          mb-8
        "
      >
        Bitácora
      </h2>

      <nav
        className="
          flex
          flex-col
          gap-3
        "
      >
        <Link
          to="/personas"
          className="
            p-3
            rounded-lg
            hover:bg-slate-700
            transition
          "
        >
          Personas
        </Link>

        <Link
          to="/actividades-individuales"
          className="
            p-3
            rounded-lg
            hover:bg-slate-700
            transition
          "
        >
          Actividades Individuales
        </Link>

        <Link
          to="/actividades-grupales"
          className="
            p-3
            rounded-lg
            hover:bg-slate-700
            transition
          "
        >
          Actividades Grupales
        </Link>

        <Link
          to="/bitacora"
          className="
            p-3
            rounded-lg
            hover:bg-slate-700
            transition
          "
        >
          Bitácora General
        </Link>
      </nav>
    </div>
  );
}