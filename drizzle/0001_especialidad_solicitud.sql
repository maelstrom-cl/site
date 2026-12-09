ALTER TABLE solicitudes ADD COLUMN especialidad TEXT NOT NULL DEFAULT 'gas' CHECK (especialidad IN ('gas', 'hidraulica'));
