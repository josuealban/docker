CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT DEFAULT '',
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO productos (nombre, descripcion, precio, stock)
SELECT 'Laptop Lenovo ThinkPad', 'Computadora portátil empresarial de 14 pulgadas, 16GB RAM, 512GB SSD', 950.00, 12
WHERE NOT EXISTS (SELECT 1 FROM productos);

INSERT INTO productos (nombre, descripcion, precio, stock)
SELECT 'Monitor Dell 24"', 'Monitor Full HD IPS con conectividad HDMI y DisplayPort', 210.50, 25
WHERE (SELECT COUNT(*) FROM productos) < 2;

INSERT INTO productos (nombre, descripcion, precio, stock)
SELECT 'Teclado Mecánico Keychron', 'Teclado inalámbrico compacto con switches brown', 89.99, 40
WHERE (SELECT COUNT(*) FROM productos) < 3;
