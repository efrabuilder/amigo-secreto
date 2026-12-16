import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"; // cifrado nativo

const clave = () => { // clave de 32 bytes
  if (!process.env.SECRET) throw new Error("Falta la variable SECRET."); // evita cifrar sin clave
  return createHash("sha256").update(process.env.SECRET).digest(); // deriva la clave
};

export function cifrar(datos) { // objeto -> texto seguro para URL
  const iv = randomBytes(12); // valor único por mensaje
  const c = createCipheriv("aes-256-gcm", clave(), iv); // cifrador
  const cuerpo = Buffer.concat([c.update(JSON.stringify(datos), "utf8"), c.final()]); // cifra
  return Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString("base64url"); // une las partes
}

export function descifrar(token) { // texto -> objeto
  const b = Buffer.from(token, "base64url"); // decodifica
  const d = createDecipheriv("aes-256-gcm", clave(), b.subarray(0, 12)); // descifrador
  d.setAuthTag(b.subarray(12, 28)); // verifica que no fue alterado
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8")); // datos
}
