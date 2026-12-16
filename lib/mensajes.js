export const texto = (nombre, evento, enlace) => // mensaje común
  `¡Hola ${nombre}! Ya se hizo el sorteo de ${evento}.\nDescubre en secreto a quién le regalas: ${enlace}`; // sin revelar el nombre

export const whatsapp = (telefono, mensaje) => // enlace que abre el chat
  `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`; // mensaje prellenado
