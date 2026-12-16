import nodemailer from "nodemailer"; // envío SMTP

export async function crearCorreo() { // prepara Gmail
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env; // credenciales
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) throw new Error("Faltan las variables de Gmail."); // aviso claro
  const t = nodemailer.createTransport({ service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } }); // conexión
  await t.verify(); // falla antes de sortear si la clave está mal
  return (para, asunto, text) => t.sendMail({ from: `Amigo secreto <${GMAIL_USER}>`, to: para, subject: asunto, text }); // función de envío
}
