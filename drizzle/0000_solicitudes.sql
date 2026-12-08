CREATE TABLE solicitudes (
  folio TEXT PRIMARY KEY,
  fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  telefono TEXT,
  comuna TEXT NOT NULL,
  tipo TEXT NOT NULL,
  servicio TEXT NOT NULL,
  descripcion TEXT NOT NULL
);
