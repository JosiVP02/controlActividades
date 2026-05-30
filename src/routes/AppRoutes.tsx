import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Personas from "../pages/Personas";

import ActividadesIndividuales from "../pages/ActividadesIndividuales";

import MainLayout from "../layouts/MainLayout";
import ActividadesGrupales from "../pages/ActividadesGrupales";

import Bitacora from "../pages/Bitacora";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route
            path="/"
            element={
              <Navigate to="/personas" />
            }
          />

          <Route
            path="/personas"
            element={<Personas />}
          />

          <Route
            path="/actividades-individuales"
            element={
              <ActividadesIndividuales />
            }
          />

          <Route
            path="/actividades-grupales"
            element={<ActividadesGrupales />}
          />

          <Route
            path="/bitacora"
            element={<Bitacora />}
          />

        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}