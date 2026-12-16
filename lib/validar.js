export function validar(lista) { // limpia y revisa participantes
  if (!Array.isArray(lista) || lista.length < 3 || lista.length > 40) throw new Error("Deben ser entre 3 y 40 personas."); // límites
  const nombres = new Set(); // detecta repetidos
  return lista.map((p) => { // revisa cada persona
    const nombre = String(p.nombre || "").trim(); // nombre limpio
    const contacto = String(p.contacto || "").trim(); // correo o teléfono
    const hogar = String(p.hogar || "").trim().toLowerCase(); // grupo opcional
    if (!nombre || nombres.has(nombre.toLowerCase())) throw new Error("Cada persona necesita un nombre distinto."); // nombre válido
    nombres.add(nombre.toLowerCase()); // lo registra
    if (/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(contacto)) return { nombre, hogar, correo: contacto }; // es correo
    let tel = contacto.replace(/\D/g, ""); // solo dígitos
    if (tel.length === 8) tel = "506" + tel; // agrega código de Costa Rica
    if (tel.length < 10 || tel.length > 15) throw new Error(`Revisa el contacto de ${nombre}.`); // inválido
    return { nombre, hogar, telefono: tel }; // es teléfono
  });
}
