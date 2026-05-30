import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getDB() {
  try {
    if (!db) {
      db = await Database.load(
        "sqlite:bitacora.db"
      );

      console.log("DB conectada");
    }

    return db;
  } catch (error) {
    console.error(
      "Error conectando DB:",
      error
    );

    throw error;
  }
}

export async function initDB() {
  const database = await getDB();

  if (!database) {
    throw new Error(
      "No se pudo conectar a SQLite"
    );
  }

  await database.execute(`
    CREATE TABLE IF NOT EXISTS personas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      edad INTEGER,
      telefono TEXT,
      contactoEmergencia TEXT
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS actividades_individuales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      persona_id INTEGER,
      fecha TEXT,
      actividad TEXT,
      objetivo TEXT,
      descripcion TEXT,
      responsable TEXT,
      FOREIGN KEY(persona_id)
      REFERENCES personas(id)
    )
  `);

  await database.execute(`
  CREATE TABLE IF NOT EXISTS actividades_grupales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha TEXT,
    actividad TEXT,
    objetivo TEXT,
    descripcion TEXT,
    responsable TEXT
  )
`);

await database.execute(`
  CREATE TABLE IF NOT EXISTS actividades_grupales_personas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actividad_grupal_id INTEGER,
    persona_id INTEGER,
    FOREIGN KEY (actividad_grupal_id) REFERENCES actividades_grupales(id),
    FOREIGN KEY (persona_id) REFERENCES personas(id)
  )
`);
































  console.log("Tablas creadas");
}

