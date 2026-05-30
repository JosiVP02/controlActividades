import { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import jsPDF from "jspdf";
// @ts-ignore
import autoTable from "jspdf-autotable";

import { Persona } from "../models/Persona";
import { obtenerPersonas } from "../services/personasService";

import {
  agregarActividadGrupal,
  eliminarActividadGrupal,
  obtenerActividadesGrupales,
} from "../services/actividadesGrupalesService";

export default function ActividadesGrupales() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [actividades, setActividades] = useState<any[]>([]);

  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 16));
  const [actividad, setActividad] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [responsable, setResponsable] = useState("");
  const [participantes, setParticipantes] = useState<number[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [fechaFiltro, setFechaFiltro] = useState("");

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setPersonas(await obtenerPersonas());
    setActividades(await obtenerActividadesGrupales());
  };

  const actividadesFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return actividades.filter((act) => {
      const participantesTexto = act.participantes || "Grupo General";

      const coincideTexto =
        !texto ||
        act.actividad?.toLowerCase().includes(texto) ||
        act.objetivo?.toLowerCase().includes(texto) ||
        act.responsable?.toLowerCase().includes(texto) ||
        participantesTexto.toLowerCase().includes(texto);

      const coincideFecha =
        !fechaFiltro || act.fecha?.slice(0, 10) === fechaFiltro;

      return coincideTexto && coincideFecha;
    });
  }, [actividades, busqueda, fechaFiltro]);

  const limpiarFormulario = () => {
    setFecha(new Date().toISOString().slice(0, 16));
    setActividad("");
    setObjetivo("");
    setDescripcion("");
    setResponsable("");
    setParticipantes([]);
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFechaFiltro("");
  };

  const guardarActividad = async () => {
    if (!actividad.trim() || !fecha) {
      alert("Complete los campos obligatorios");
      return;
    }

    await agregarActividadGrupal({
      fecha,
      actividad,
      objetivo,
      descripcion,
      responsable,
      participantes,
    });

    limpiarFormulario();
    await cargarDatos();
  };

  const eliminarActividad = async (id: number) => {
    if (!confirm("¿Desea eliminar esta actividad grupal?")) return;

    await eliminarActividadGrupal(id);
    await cargarDatos();
  };

  const exportarPDF = (act: any) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Reporte de Actividad Grupal", 14, 20);

    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 28);

    autoTable(doc, {
      startY: 38,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
      body: [
        ["Fecha y hora", new Date(act.fecha).toLocaleString()],
        ["Actividad", act.actividad],
        ["Objetivo", act.objetivo || "No indicado"],
        ["Descripción", act.descripcion || "No indicada"],
        ["Responsable", act.responsable || "No indicado"],
        ["Participantes", act.participantes || "Grupo General"],
      ],
    });

    doc.save(`actividad_grupal_${act.id}.pdf`);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Actividades Grupales</h1>
        <p>Registro de actividades grupales con participantes opcionales.</p>
      </div>

      <section className="card form-card compact-card">
        <div className="section-header">
          <h2>Agregar actividad grupal</h2>
          <p>Complete la información de la actividad grupal.</p>
        </div>

        <div className="form-grid">
          <div>
            <label>Fecha y hora</label>
            <input
              type="datetime-local"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>

          <div>
            <label>Responsable</label>
            <input
              type="text"
              placeholder="Nombre del responsable"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
            />
          </div>

          <div>
            <label>Actividad</label>
            <input
              type="text"
              placeholder="Ej: Terapia recreativa"
              value={actividad}
              onChange={(e) => setActividad(e.target.value)}
            />
          </div>

          <div>
            <label>Objetivo</label>
            <input
              type="text"
              placeholder="Ej: Integración social"
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
            />
          </div>

          <div>
            <label>Participantes opcionales</label>
            <Select
              isMulti
              options={personas.map((p) => ({
                value: p.id,
                label: p.nombre,
              }))}
              placeholder="Buscar participantes..."
              value={personas
                .filter((p) => participantes.includes(p.id))
                .map((p) => ({
                  value: p.id,
                  label: p.nombre,
                }))}
              onChange={(selected) =>
                setParticipantes(selected.map((s) => s.value))
              }
            />
          </div>

          <div>
            <label>Descripción</label>
            <textarea
              placeholder="Detalle de la actividad grupal..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn-secondary" onClick={limpiarFormulario}>
            Limpiar
          </button>

          <button className="btn-primary" onClick={guardarActividad}>
            Guardar actividad
          </button>
        </div>
      </section>

      <section className="card table-card">
        <div className="section-header">
          <h2>Actividades grupales registradas</h2>
          <p>Filtre por actividad, responsable, participantes o fecha.</p>
        </div>

        <div className="filters-row">
          <input
            type="text"
            placeholder="Buscar actividad grupal..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <input
            type="date"
            value={fechaFiltro}
            onChange={(e) => setFechaFiltro(e.target.value)}
          />

          <button className="btn-secondary" onClick={limpiarFiltros}>
            Limpiar filtros
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Actividad</th>
                <th>Objetivo</th>
                <th>Responsable</th>
                <th>Participantes</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {actividadesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No hay actividades grupales registradas.
                  </td>
                </tr>
              ) : (
                actividadesFiltradas.map((act) => (
                  <tr key={act.id}>
                    <td>{new Date(act.fecha).toLocaleString()}</td>
                    <td>{act.actividad}</td>
                    <td>{act.objetivo}</td>
                    <td>{act.responsable}</td>
                    <td>{act.participantes || "Grupo General"}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-delete"
                          onClick={() => eliminarActividad(act.id)}
                        >
                          Eliminar
                        </button>

                        <button
                          className="btn-pdf"
                          onClick={() => exportarPDF(act)}
                        >
                          PDF
                        </button>
                      </div>
                    </td>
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