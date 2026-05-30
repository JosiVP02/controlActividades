import { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import jsPDF from "jspdf";
// @ts-ignore
import autoTable from "jspdf-autotable";

import { Persona } from "../models/Persona";
import { obtenerPersonas } from "../services/personasService";
import {
  agregarActividad,
  obtenerActividades,
  eliminarActividad,
  actualizarActividad,
} from "../services/actividadesIndividualesService";

export default function ActividadesIndividuales() {
  const [personas, setPersonas]       = useState<Persona[]>([]);
  const [actividades, setActividades] = useState<any[]>([]);

  const [editandoId, setEditandoId]   = useState<number | null>(null);
  const [personaId, setPersonaId]     = useState("");
  const [fecha, setFecha]             = useState(new Date().toISOString().slice(0, 16));
  const [actividad, setActividad]     = useState("");
  const [objetivo, setObjetivo]       = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [responsable, setResponsable] = useState("");

  const [busqueda, setBusqueda]       = useState("");
  const [fechaFiltro, setFechaFiltro] = useState("");

  useEffect(() => { cargarDatos(); }, []);

  const cargarDatos = async () => {
    setPersonas(await obtenerPersonas());
    setActividades(await obtenerActividades());
  };

  const actividadesFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();
    return actividades.filter((act) => {
      const coincideTexto =
        !texto ||
        act.persona_nombre?.toLowerCase().includes(texto) ||
        act.actividad?.toLowerCase().includes(texto) ||
        act.objetivo?.toLowerCase().includes(texto) ||
        act.responsable?.toLowerCase().includes(texto);
      const coincideFecha = !fechaFiltro || act.fecha?.slice(0, 10) === fechaFiltro;
      return coincideTexto && coincideFecha;
    });
  }, [actividades, busqueda, fechaFiltro]);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setPersonaId("");
    setFecha(new Date().toISOString().slice(0, 16));
    setActividad("");
    setObjetivo("");
    setDescripcion("");
    setResponsable("");
  };

  const guardarActividad = async () => {
    if (!personaId || !actividad.trim() || !fecha) {
      alert("Complete los campos obligatorios: Persona, Actividad y Fecha.");
      return;
    }
    const data = {
      persona_id: Number(personaId),
      fecha,
      actividad,
      objetivo,
      descripcion,
      responsable,
    };
    if (editandoId !== null) await actualizarActividad({ ...data, id: editandoId });
    else await agregarActividad(data);
    limpiarFormulario();
    await cargarDatos();
  };

  const editarActividad = (act: any) => {
    setEditandoId(act.id);
    setPersonaId(act.persona_id.toString());
    setFecha(act.fecha.slice(0, 16));
    setActividad(act.actividad || "");
    setObjetivo(act.objetivo || "");
    setDescripcion(act.descripcion || "");
    setResponsable(act.responsable || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const eliminarActividadDB = async (id: number) => {
    if (!confirm("¿Desea eliminar esta actividad?")) return;
    await eliminarActividad(id);
    await cargarDatos();
  };

  const exportarPDF = (act: any) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Reporte de Actividad Individual", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 28);
    autoTable(doc, {
      startY: 38,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
      body: [
        ["Fecha y hora",  new Date(act.fecha).toLocaleString()],
        ["Persona",       act.persona_nombre],
        ["Actividad",     act.actividad],
        ["Objetivo",      act.objetivo      || "No indicado"],
        ["Descripción",   act.descripcion   || "No indicada"],
        ["Responsable",   act.responsable   || "No indicado"],
      ],
    });
    doc.save(`actividad_individual_${act.id}.pdf`);
  };

  return (
    <div className="page">

      {/* ── ENCABEZADO ── */}
      <div className="page-header">
        <h1>Actividades Individuales</h1>
        <p>Registro de actividades realizadas a una persona específica.</p>
      </div>

      {/* ── FORMULARIO ── */}
      <section className="card form-card">
        <div className="section-header">
          <h2>{editandoId !== null ? "Editar actividad" : "Agregar actividad"}</h2>
          <p>Complete la información de la actividad individual.</p>
        </div>

        {/*
          6 campos en grid 2 columnas = 3 filas compactas
          Fila 1: Persona | Fecha y hora
          Fila 2: Actividad | Objetivo
          Fila 3: Descripción | Responsable
        */}
        <div className="form-grid">

          {/* Persona */}
          <div>
            <label>Persona *</label>
            <Select
              options={personas.map((p) => ({ value: p.id, label: p.nombre }))}
              placeholder="Buscar persona..."
              value={
                personaId
                  ? {
                      value: Number(personaId),
                      label: personas.find((p) => p.id === Number(personaId))?.nombre || "",
                    }
                  : null
              }
              onChange={(selected) => setPersonaId(selected?.value.toString() || "")}
              styles={{
                control: (base) => ({
                  ...base,
                  minHeight: "34px",
                  fontSize: "13px",
                  borderColor: "#cbd5e1",
                  boxShadow: "none",
                }),
                menu: (base) => ({ ...base, fontSize: "13px", zIndex: 9999 }),
              }}
            />
          </div>

          {/* Fecha y hora */}
          <div>
            <label>Fecha y hora *</label>
            <input
              type="datetime-local"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>

          {/* Actividad */}
          <div>
            <label>Actividad *</label>
            <input
              type="text"
              placeholder="Ej: Ejercicios de memoria"
              value={actividad}
              onChange={(e) => setActividad(e.target.value)}
            />
          </div>

          {/* Objetivo */}
          <div>
            <label>Objetivo</label>
            <input
              type="text"
              placeholder="Ej: Estimular la concentración"
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
            />
          </div>

          {/* Descripción */}
          <div>
            <label>Descripción</label>
            <textarea
              placeholder="Detalle de la actividad realizada..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          {/* Responsable */}
          <div>
            <label>Responsable</label>
            <input
              type="text"
              placeholder="Nombre del responsable"
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
            />
          </div>

        </div>

        <div className="form-actions">
          <button className="btn-secondary" onClick={limpiarFormulario}>
            Limpiar
          </button>
          <button className="btn-primary" onClick={guardarActividad}>
            {editandoId !== null ? "Actualizar actividad" : "Guardar actividad"}
          </button>
        </div>
      </section>

      {/* ── TABLA ── */}
      <section className="card table-card">
        <div className="section-header">
          <h2>Actividades registradas</h2>
          <p>Filtre por nombre, actividad, objetivo, responsable o fecha.</p>
        </div>

        <div className="filters-row">
          <input
            type="text"
            placeholder="Buscar por persona, actividad, objetivo o responsable..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <input
            type="date"
            value={fechaFiltro}
            onChange={(e) => setFechaFiltro(e.target.value)}
          />
          <button className="btn-secondary" onClick={() => { setBusqueda(""); setFechaFiltro(""); }}>
            Limpiar filtros
          </button>
        </div>

        {/* Este div tiene flex:1 + min-height:0 → genera el scroll */}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Persona</th>
                <th>Actividad</th>
                <th>Objetivo</th>
                <th>Responsable</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {actividadesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No hay actividades registradas.
                  </td>
                </tr>
              ) : (
                actividadesFiltradas.map((act) => (
                  <tr key={act.id}>
                    <td>{new Date(act.fecha).toLocaleString()}</td>
                    <td>{act.persona_nombre}</td>
                    <td>{act.actividad}</td>
                    <td>{act.objetivo || "—"}</td>
                    <td>{act.responsable || "—"}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit"   onClick={() => editarActividad(act)}>Editar</button>
                        <button className="btn-delete" onClick={() => eliminarActividadDB(act.id)}>Eliminar</button>
                        <button className="btn-pdf"    onClick={() => exportarPDF(act)}>PDF</button>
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