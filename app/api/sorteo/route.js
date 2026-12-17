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

function auditar(personas, parejas) { // revisa el reparto
  const resumen = { // solo conteos, sin nombres
    participantes: personas.length, // total de personas
    regalan: new Set(parejas.map((p) => p.quien.nombre)).size, // personas que regalan
    reciben: new Set(parejas.map((p) => p.aQuien.nombre)).size, // personas que reciben
    autoasignados: parejas.filter((p) => p.quien.nombre === p.aQuien.nombre).length, // se tocó a sí mismo
    mismoGrupo: parejas.filter((p) => p.quien.hogar && p.quien.hogar === p.aQuien.hogar).length, // choque de grupo
  };
  resumen.correcto = // condición de sorteo válido
    resumen.regalan === resumen.participantes && // todos regalan
    resumen.reciben === resumen.participantes && // todos reciben
    resumen.autoasignados === 0 && // nadie a sí mismo
    resumen.mismoGrupo === 0; // grupos respetados
  return resumen; // devuelve el resumen
}

export async function POST(req) { // recibe el formulario
  try {
    const { clave, evento, participantes } = await req.json(); // datos enviados
    if (!claveCorrecta(clave)) return Response.json({ error: "Clave de organizador incorrecta." }, { status: 401 }); // bloquea
    const personas = validar(participantes); // limpia datos
    const titulo = String(evento || "Amigo secreto").slice(0, 80); // nombre del evento
    const parejas = sortear(personas); // hace el reparto
    const auditoria = auditar(personas, parejas); // comprueba el reparto
    console.log("AUDITORIA sorteo:", JSON.stringify(auditoria)); // registro en Vercel
    if (!auditoria.correcto) throw new Error("El sorteo no pasó la validación."); // no envía si falla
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
    console.log("AUDITORIA envios:", JSON.stringify({ // registro de envíos
      correos: resultados.filter((r) => r.enviado).length, // enviados
      fallidos: resultados.filter((r) => r.respaldo).length, // con error
      whatsappPendientes: resultados.filter((r) => r.whatsapp).length, // manuales
    }));
    return Response.json({ resultados }); // respuesta
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 }); // error legible
  }
}
