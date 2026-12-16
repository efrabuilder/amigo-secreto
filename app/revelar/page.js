"use client"; // navegador
import { useState } from "react"; // estado

export default function Revelar() { // pantalla del participante
  const [d, setD] = useState(null); // resultado

  async function abrir() { // descifra al tocar
    const r = await fetch("/api/revelar", { method: "POST", body: JSON.stringify({ token: location.hash.slice(1) }) }); // pide datos
    setD(await r.json()); // guarda
  }

  if (!d) return (<><h1>Tienes un secreto</h1><button onClick={abrir}>Ver a quién le regalo</button></>); // antes de abrir
  if (d.error) return <p>{d.error}</p>; // enlace malo
  return (<><p>{d.de}, en {d.evento} le regalas a:</p><h1>{d.para}</h1></>); // revelación
}
