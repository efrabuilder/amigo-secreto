import "./globals.css"; // estilos globales

export const metadata = { title: "Amigo secreto" }; // título de pestaña

export default function Layout({ children }) { // estructura base
  return (
    <html lang="es">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;700&display=swap" /></head>
      <body><main>{children}</main></body>
    </html>
  );
}
