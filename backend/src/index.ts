import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, ensureSchema } from './db';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Error en healthcheck:', error);
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.get('/api/productos', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, nombre, descripcion, precio::float8 AS precio, stock, creado_en FROM productos ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error al listar productos:', error);
    res.status(500).json({ error: 'Error interno al obtener productos' });
  }
});

app.get('/api/productos/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID de producto inválido' });
  }

  try {
    const result = await pool.query(
      'SELECT id, nombre, descripcion, precio::float8 AS precio, stock, creado_en FROM productos WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    return res.status(500).json({ error: 'Error interno al obtener producto' });
  }
});

app.post('/api/productos', async (req: Request, res: Response) => {
  const { nombre, descripcion = '', precio, stock } = req.body;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }

  const precioNum = Number(precio);
  const stockNum = Number(stock);

  if (Number.isNaN(precioNum) || precioNum < 0) {
    return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });
  }
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    return res.status(400).json({ error: 'El stock debe ser un entero mayor o igual a 0' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO productos (nombre, descripcion, precio, stock)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nombre, descripcion, precio::float8 AS precio, stock, creado_en`,
      [nombre.trim(), String(descripcion).trim(), precioNum, stockNum]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear producto:', error);
    return res.status(500).json({ error: 'Error interno al crear producto' });
  }
});

app.put('/api/productos/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID de producto inválido' });
  }

  const { nombre, descripcion = '', precio, stock } = req.body;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }

  const precioNum = Number(precio);
  const stockNum = Number(stock);

  if (Number.isNaN(precioNum) || precioNum < 0) {
    return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });
  }
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    return res.status(400).json({ error: 'El stock debe ser un entero mayor o igual a 0' });
  }

  try {
    const result = await pool.query(
      `UPDATE productos
       SET nombre = $1, descripcion = $2, precio = $3, stock = $4
       WHERE id = $5
       RETURNING id, nombre, descripcion, precio::float8 AS precio, stock, creado_en`,
      [nombre.trim(), String(descripcion).trim(), precioNum, stockNum, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    return res.status(500).json({ error: 'Error interno al actualizar producto' });
  }
});

app.delete('/api/productos/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID de producto inválido' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM productos WHERE id = $1 RETURNING id',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json({ message: 'Producto eliminado correctamente', id });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return res.status(500).json({ error: 'Error interno al eliminar producto' });
  }
});

ensureSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor backend escuchando en el puerto ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('No se pudo inicializar el esquema de base de datos:', error);
    process.exit(1);
  });
