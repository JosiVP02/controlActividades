import { getDB } from "../database/database";

export async function obtenerBitacora(): Promise<any[]> {
  const db = await getDB();

  const resultado = await db.select(`
    SELECT
      ai.fecha,
      'Individual' AS tipo,
      p.nombre AS persona_grupo,
      ai.actividad
    FROM actividades_individuales ai
    INNER JOIN personas p
      ON p.id = ai.persona_id

    UNION ALL

    SELECT
      ag.fecha,
      'Grupal' AS tipo,
      'Grupo General' AS persona_grupo,
      ag.actividad
    FROM actividades_grupales ag

    ORDER BY fecha DESC
  `);

  return resultado as any[];
}