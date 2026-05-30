import { getDB } from "../database/database";

export async function obtenerActividades(): Promise<
  any[]
> {
  const db = await getDB();

  const result = await db.select<any[]>(`
    SELECT 
      ai.*,
      p.nombre as persona_nombre
    FROM actividades_individuales ai
    INNER JOIN personas p
      ON ai.persona_id = p.id
    ORDER BY ai.fecha DESC
  `);

  return result;
}

export async function agregarActividad(
  actividad: any
) {
  const db = await getDB();

  await db.execute(
    `
    INSERT INTO actividades_individuales
    (
      persona_id,
      fecha,
      actividad,
      objetivo,
      descripcion,
      responsable
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `,
    [
      actividad.persona_id,
      actividad.fecha,
      actividad.actividad,
      actividad.objetivo,
      actividad.descripcion,
      actividad.responsable,
    ]
  );
}

export async function eliminarActividad(
  id: number
) {
  const db = await getDB();

  await db.execute(
    `
    DELETE FROM actividades_individuales
    WHERE id = ?
  `,
    [id]
  );
}

export async function actualizarActividad(
  actividad: any
) {
  const db = await getDB();

  await db.execute(
    `
    UPDATE actividades_individuales
    SET
      persona_id = ?,
      fecha = ?,
      actividad = ?,
      objetivo = ?,
      descripcion = ?,
      responsable = ?
    WHERE id = ?
  `,
    [
      actividad.persona_id,
      actividad.fecha,
      actividad.actividad,
      actividad.objetivo,
      actividad.descripcion,
      actividad.responsable,
      actividad.id,
    ]
  );
}