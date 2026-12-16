import { timingSafeEqual } from "crypto"; // comparación segura
import { validar } from "../../../lib/validar"; // revisión de datos
import { sortear } from "../../../lib/sorteo"; // reparto
import { cifrar } from "../../../lib/token"; // enlaces secretos
import { crearCorreo } from "../../../lib/correo"; // Gmail
import { texto, whatsapp } from "../../../lib/mensajes"; // textos

export const maxDuration = 60; // tiempo máximo en Vercel

function claveCorrecta(recibida) { // valida al organizador
  const a = Buffer.from(String(recibida || "")); // clave recibida
  const b = Buffer.from(process.env.ADMIN_PASSWORD || ""); // clave real
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b); // compara
}

export async function POST(req) { // recibe el formulario
  try {
    const { clave, evento, participantes } = await req.json(); // datos enviados
    if (!claveCorrecta(clave)) return Response.json({ error: "Clave de organizador incorrecta." }, { status: 401 }); // bloquea
    const personas = validar(participantes); // limpia datos
    const titulo = String(evento || "Amigo secreto").slice(0, 80); // nombre del evento
    const parejas = sortear(personas); // hace el reparto
    const enviar = personas.some((p) => p.correo) ? await crearCorreo() : null; // Gmail solo si se usa
    const origen = new URL(req.url).origin; // dirección de la app
    const resultados = []; // resumen sin revelar parejas
    for (const { quien, aQuien } of parejas) { // uno por uno
      const enlace = `${origen}/revelar#${cifrar({ de: quien.nombre, para: aQuien.nombre, evento: titulo })}`; // enlace cifrado
      const msg = texto(quien.nombre, titulo, enlace); // mensaje
      if (quien.telefono) { resultados.push({ nombre: quien.nombre, whatsapp: whatsapp(quien.telefono, msg) }); continue; } // envío manual
      try {
        await enviar(quien.correo, `${titulo}: tu amigo secreto`, msg); // envía correo
        resultados.push({ nombre: quien.nombre, enviado: true }); // éxito
      } catch {
        resultados.push({ nombre: quien.nombre, respaldo: `mailto:${quien.correo}?body=${encodeURIComponent(msg)}` }); // reenvío sin repetir sorteo
      }
    }
    return Response.json({ resultados }); // respuesta
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 }); // error legible
  }
}
