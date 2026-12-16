import { randomInt } from "crypto"; // azar seguro

function mezclar(lista) { // mezcla Fisher-Yates
  const a = [...lista]; // copia para no alterar la original
  for (let i = a.length - 1; i > 0; i--) { // recorre de atrás hacia adelante
    const j = randomInt(i + 1); // posición al azar
    [a[i], a[j]] = [a[j], a[i]]; // intercambia
  }
  return a; // lista mezclada
}

export function sortear(personas) { // devuelve parejas quien -> aQuien
  for (let intento = 0; intento < 2000; intento++) { // reintenta si hay choque
    const destinos = mezclar(personas); // posible reparto
    const valido = personas.every((p, i) => // revisa cada pareja
      p !== destinos[i] && // nadie se regala a sí mismo
      !(p.hogar && p.hogar === destinos[i].hogar)); // ni a alguien de su grupo
    if (valido) return personas.map((p, i) => ({ quien: p, aQuien: destinos[i] })); // listo
  }
  throw new Error("No hay reparto posible con esos grupos. Quita alguna restricción."); // sin solución
}
