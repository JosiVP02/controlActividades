import { getDB } from "../database/database";

export async function obtenerActividadesGrupales(): Promise<any[]> {
  const db = await getDB();

  return await db.select<any[]>(`
    SELECT 
      ag.*,
      GROUP_CONCAT(p.nombre, ', ') AS participantes
    FROM actividades_grupales ag
    LEFT JOIN actividades_grupales_personas agp
      ON ag.id = agp.actividad_grupal_id
    LEFT JOIN personas p
      ON agp.persona_id = p.id
    GROUP BY ag.id
    ORDER BY ag.fecha DESC
  `);
}

export async function agregarActividadGrupal(actividad: any) {
  const db = await getDB();

  await db.execute(
    `
    INSERT INTO actividades_grupales
    (fecha, actividad, objetivo, descripcion, responsable)
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      actividad.fecha,
      actividad.actividad,
      actividad.objetivo,
      actividad.descripcion,
      actividad.responsable,
    ]
  );

  const result = await db.select<any[]>(`
    SELECT last_insert_rowid() as id
  `);

  const actividadId = result[0].id;

  for (const personaId of actividad.participantes || []) {
    await db.execute(
      `
      INSERT INTO actividades_grupales_personas
      (actividad_grupal_id, persona_id)
      VALUES (?, ?)
      `,
      [actividadId, personaId]
    );
  }
}

export async function eliminarActividadGrupal(id: number) {
  const db = await getDB();

  await db.execute(
    "DELETE FROM actividades_grupales_personas WHERE actividad_grupal_id = ?",
    [id]
  );

  await db.execute(
    "DELETE FROM actividades_grupales WHERE id = ?",
    [id]
  );
}