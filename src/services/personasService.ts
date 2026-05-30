import { getDB } from "../database/database";
import { Persona } from "../models/Persona";

export async function obtenerPersonas(): Promise<
  Persona[]
> {
  const db = await getDB();

  const result =
    await db.select<Persona[]>(
      "SELECT * FROM personas"
    );

  return result;
}

export async function agregarPersona(
  persona: Persona
) {
  const db = await getDB();

  await db.execute(
    `
    INSERT INTO personas
    (
      nombre,
      edad,
      telefono,
      contactoEmergencia
    )
    VALUES (?, ?, ?, ?)
  `,
    [
      persona.nombre,
      persona.edad,
      persona.telefono,
      persona.contactoEmergencia,
    ]
  );
}

export async function eliminarPersonaDB(
  id: number
) {
  const db = await getDB();

  await db.execute(
    "DELETE FROM personas WHERE id = ?",
    [id]
  );
}

export async function actualizarPersona(
  persona: Persona
) {
  const db = await getDB();

  await db.execute(
    `
    UPDATE personas
    SET nombre = ?,
        edad = ?,
        telefono = ?,
        contactoEmergencia = ?
    WHERE id = ?
  `,
    [
      persona.nombre,
      persona.edad,
      persona.telefono,
      persona.contactoEmergencia,
      persona.id,
    ]
  );
}