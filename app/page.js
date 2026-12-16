"use client"; // se ejecuta en el navegador
import { useState } from "react"; // estado

const vacio = () => ({ nombre: "", contacto: "", hogar: "" }); // persona nueva

export default function Inicio() { // pantalla del organizador
  const [evento, setEvento] = useState("Amigo secreto familiar"); // nombre
  const [clave, setClave] = useState(""); // clave
  const [gente, setGente] = useState([vacio(), vacio(), vacio()]); // participantes
  const [res, setRes] = useState(null); // resultado
  const [error, setError] = useState(""); // mensaje de error
  const [cargando, setCargando] = useState(false); // evita doble clic

  const cambiar = (i, campo, valor) => setGente(gente.map((p, j) => (j === i ? { ...p, [campo]: valor } : p))); // edita una persona

  async function sortear() { // llama al servidor
    setCargando(true); setError(""); // reinicia estado
    try {
      const r = await fetch("/api/sorteo", { method: "POST", body: JSON.stringify({ clave, evento, participantes: gente }) }); // envía
      const d = await r.json(); // lee respuesta
      if (d.error) setError(d.error); else setRes(d.resultados); // muestra
    } catch { setError("No se pudo conectar. Revisa tu correo enviado antes de repetir."); } // fallo de red
    setCargando(false); // libera botón
  }

  if (res) return ( // vista de resultados
    <>
      <h1>Sorteo listo</h1>
      <p>No cierres esta página hasta terminar los envíos. Si repites el sorteo, las parejas cambian.</p>
      {res.map((r) => (
        <p key={r.nombre}>{r.nombre}: {r.enviado ? "correo enviado" : <a href={r.whatsapp || r.respaldo} target="_blank" rel="noreferrer">{r.whatsapp ? "enviar por WhatsApp" : "falló, enviar manualmente"}</a>}</p>
      ))}
    </>
  );

  return ( // formulario
    <>
      <h1>Amigo secreto</h1>
      <input value={evento} onChange={(e) => setEvento(e.target.value)} aria-label="Nombre del evento" />
      {gente.map((p, i) => (
        <fieldset key={i}>
          <input placeholder="Nombre" value={p.nombre} onChange={(e) => cambiar(i, "nombre", e.target.value)} />
          <input placeholder="Gmail o teléfono" value={p.contacto} onChange={(e) => cambiar(i, "contacto", e.target.value)} />
          <input placeholder="Grupo (opcional): quienes comparten grupo no se regalan" value={p.hogar} onChange={(e) => cambiar(i, "hogar", e.target.value)} />
          {gente.length > 3 && <button className="suave" onClick={() => setGente(gente.filter((_, j) => j !== i))}>Quitar persona</button>}
        </fieldset>
      ))}
      <button className="suave" onClick={() => setGente([...gente, vacio()])}>Agregar persona</button>
      <input type="password" placeholder="Clave de organizador" value={clave} onChange={(e) => setClave(e.target.value)} />
      <button onClick={sortear} disabled={cargando}>{cargando ? "Sorteando…" : "Sortear y notificar"}</button>
      <p role="alert">{error}</p>
    </>
  );
}
