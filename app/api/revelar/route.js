import { descifrar } from "../../../lib/token"; // abre el enlace

export async function POST(req) { // recibe el token
  try {
    const { token } = await req.json(); // token del enlace
    return Response.json(descifrar(token)); // devuelve el resultado
  } catch {
    return Response.json({ error: "Este enlace no es válido." }, { status: 400 }); // enlace dañado
  }
}
