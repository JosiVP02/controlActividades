import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
// @ts-ignore
import autoTable from "jspdf-autotable";

import { obtenerBitacora } from "../services/bitacoraService";

export default function Bitacora() {
  const [datos, setDatos] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [tipo, setTipo] = useState("Todas");

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const data = await obtenerBitacora();
    setDatos(data);
  };

  const datosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return datos.filter((item) => {
      const coincideBusqueda =
        !texto ||
        item.actividad?.toLowerCase().includes(texto) ||
        item.persona_grupo?.toLowerCase().includes(texto);

      const coincideTipo =
        tipo === "Todas" || item.tipo === tipo;

      return coincideBusqueda && coincideTipo;
    });
  }, [datos, busqueda, tipo]);

  const totalIndividuales = datosFiltrados.filter(
    (x) => x.tipo === "Individual"
  ).length;

  const totalGrupales = datosFiltrados.filter(
    (x) => x.tipo === "Grupal"
  ).length;

  const exportarPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Bitácora General de Actividades", 14, 20);

    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 28);

    autoTable(doc, {
      startY: 36,
      theme: "grid",
      head: [["Fecha", "Tipo", "Persona / Grupo", "Actividad"]],
      body: datosFiltrados.map((item) => [
        new Date(item.fecha).toLocaleString(),
        item.tipo,
        item.persona_grupo,
        item.actividad,
      ]),
    });

    doc.save("bitacora_general.pdf");
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Bitácora General</h1>
        <p>Registro general de todas las actividades realizadas.</p>
      </div>

      <section className="card form-card">
        <div className="filters-row">
          <input
            placeholder="Buscar actividad o persona..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="Todas">Todas</option>
            <option value="Individual">Individual</option>
            <option value="Grupal">Grupal</option>
          </select>

          <button className="btn-primary" onClick={exportarPDF}>
            Exportar PDF
          </button>
        </div>

        <div className="stats-row">
          <span>Individuales: {totalIndividuales}</span>
          <span>  Grupales: {totalGrupales}</span>
          <span>  Total: {datosFiltrados.length}</span>
        </div>
      </section>

      <section className="card table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Persona / Grupo</th>
                <th>Actividad</th>
              </tr>
            </thead>

            <tbody>
              {datosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-row">
                    No hay actividades registradas.
                  </td>
                </tr>
              ) : (
                datosFiltrados.map((item, index) => (
                  <tr key={index}>
                    <td>{new Date(item.fecha).toLocaleString()}</td>
                    <td>{item.tipo}</td>
                    <td>{item.persona_grupo}</td>
                    <td>{item.actividad}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}