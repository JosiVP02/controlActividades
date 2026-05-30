import { useEffect, useState } from "react";

import AppRoutes from "./routes/AppRoutes";

import { initDB } from "./database/database";

function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    iniciar();
  }, []);

  const iniciar = async () => {
    await initDB();

    setReady(true);
  };

  if (!ready) {
    return <h1>Cargando base de datos...</h1>;
  }

  return <AppRoutes />;
}

export default App;