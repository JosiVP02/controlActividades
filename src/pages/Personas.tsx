import { useEffect, useMemo, useState } from "react";
import { Persona } from "../models/Persona";
import {
  agregarPersona,
  eliminarPersonaDB,
  obtenerPersonas,
  actualizarPersona,
} from "../services/personasService";

export default function Personas() {
  const [personas, setPersonas]               = useState<Persona[]>([]);
  const [editandoId, setEditandoId]           = useState<number | null>(null);
  const [nombre, setNombre]                   = useState("");
  const [edad, setEdad]                       = useState("");
  const [telefono, setTelefono]               = useState("");
  const [contactoEmergencia, setContactoEmergencia] = useState("");
  const [busqueda, setBusqueda]               = useState("");

  useEffect(() => { cargarPersonas(); }, []);

  const cargarPersonas = async () => {
    setPersonas(await obtenerPersonas());
  };

  const personasFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();
    if (!texto) return personas;
    return personas.filter((p) =>
      p.nombre?.toLowerCase().includes(texto) ||
      p.telefono?.toLowerCase().includes(texto) ||
      p.contactoEmergencia?.toLowerCase().includes(texto) ||
      p.edad?.toString().includes(texto)
    );
  }, [personas, busqueda]);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre("");
    setEdad("");
    setTelefono("");
    setContactoEmergencia("");
  };

  const guardarPersona = async () => {
    if (!nombre.trim()) {
      alert("Ingrese el nombre");
      return;
    }
    const persona: Persona = {
      id: editandoId || 0,
      nombre,
      edad: Number(edad),
      telefono,
      contactoEmergencia,
    };
    if (editandoId !== null) await actualizarPersona(persona);
    else await agregarPersona(persona);
    limpiarFormulario();
    await cargarPersonas();
  };

  const editarPersona = (persona: Persona) => {
    setEditandoId(persona.id);
    setNombre(persona.nombre);
    setEdad(persona.edad?.toString() || "");
    setTelefono(persona.telefono || "");
    setContactoEmergencia(persona.contactoEmergencia || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const eliminarPersona = async (id: number) => {
    if (!confirm("¿Desea eliminar esta persona?")) return;
    await eliminarPersonaDB(id);
    await cargarPersonas();
  };

  return (
    <div className="page">

      {/* ── ENCABEZADO ── */}
      <div className="page-header">
        <h1>Personas</h1>
        <p>Registro y administración de personas del sistema.</p>
      </div>

      {/* ── FORMULARIO ── */}
      <section className="card form-card">
        <div className="section-header">
          <h2>{editandoId !== null ? "Editar persona" : "Agregar persona"}</h2>
          <p>Complete los datos principales de la persona.</p>
        </div>

        {/*
          4 campos en grid 2 columnas = 2 filas compactas
          Fila 1: Nombre | Edad
          Fila 2: Teléfono | Contacto de emergencia
        */}
        <div className="form-grid">

          <div>
            <label>Nombre completo *</label>
            <input
              type="text"
              placeholder="Ej: María González"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div>
            <label>Edad</label>
            <input
              type="number"
              placeholder="Ej: 74"
              value={edad}
              onChange={(e) => setEdad(e.target.value)}
            />
          </div>

          <div>
            <label>Teléfono</label>
            <input
              type="text"
              placeholder="Ej: 8888-8888"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          <div>
            <label>Contacto de emergencia</label>
            <input
              type="text"
              placeholder="Nombre o teléfono"
              value={contactoEmergencia}
              onChange={(e) => setContactoEmergencia(e.target.value)}
            />
          </div>

        </div>

        <div className="form-actions">
          <button className="btn-secondary" onClick={limpiarFormulario}>
            Limpiar
          </button>
          <button className="btn-primary" onClick={guardarPersona}>
            {editandoId !== null ? "Actualizar persona" : "Guardar persona"}
          </button>
        </div>
      </section>

      {/* ── TABLA ── */}
      <section className="card table-card">
        <div className="section-header">
          <h2>Personas registradas</h2>
          <p>Busque por nombre, edad, teléfono o contacto.</p>
        </div>

        <div className="filters-row one-filter">
          <input
            type="text"
            placeholder="Buscar persona..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {/* flex:1 + min-height:0 → scroll interno */}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Edad</th>
                <th>Teléfono</th>
                <th>Contacto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {personasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-row">
                    No hay personas registradas.
                  </td>
                </tr>
              ) : (
                personasFiltradas.map((persona) => (
                  <tr key={persona.id}>
                    <td>{persona.nombre}</td>
                    <td>{persona.edad || "—"}</td>
                    <td>{persona.telefono || "—"}</td>
                    <td>{persona.contactoEmergencia || "—"}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit"   onClick={() => editarPersona(persona)}>Editar</button>
                        <button className="btn-delete" onClick={() => eliminarPersona(persona.id)}>Eliminar</button>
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