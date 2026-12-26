import { useEffect, useState, FormEvent } from 'react';

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  creado_en?: string;
}

interface FormState {
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
}

const initialForm: FormState = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
};

export default function App() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchProductos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/productos');
      if (!res.ok) throw new Error('No se pudo cargar el listado de productos');
      const data: Producto[] = await res.json();
      setProductos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.nombre.trim()) {
      setError('El nombre del producto es obligatorio.');
      return;
    }

    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
    };

    if (Number.isNaN(payload.precio) || payload.precio < 0) {
      setError('El precio debe ser un número mayor o igual a 0.');
      return;
    }

    if (!Number.isInteger(payload.stock) || payload.stock < 0) {
      setError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    setSubmitting(true);
    try {
      const url = editingId ? `/api/productos/${editingId}` : '/api/productos';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar el producto');
      }

      setSuccess(editingId ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.');
      setForm(initialForm);
      setEditingId(null);
      await fetchProductos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar la solicitud');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (producto: Producto) => {
    setEditingId(producto.id);
    setForm({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: String(producto.precio),
      stock: String(producto.stock),
    });
    setError(null);
    setSuccess(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError(null);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este producto?')) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/productos/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al eliminar producto');
      setSuccess('Producto eliminado correctamente.');
      if (editingId === id) {
        handleCancelEdit();
      }
      await fetchProductos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar producto');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Gestión de Productos</h1>
          <p className="subtitle">Aplicación Fullstack con React, Express, PostgreSQL y Docker Compose</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchProductos} disabled={loading}>
          {loading ? 'Actualizando...' : 'Actualizar lista'}
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <main className="grid">
        <section className="card">
          <h2>{editingId ? `Editar Producto #${editingId}` : 'Nuevo Producto'}</h2>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="nombre">Nombre *</label>
              <input
                id="nombre"
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej. Laptop Lenovo"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                rows={3}
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Detalles del producto..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="precio">Precio (USD) *</label>
                <input
                  id="precio"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.precio}
                  onChange={(e) => setForm({ ...form, precio: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock">Stock *</label>
                <input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Guardando...' : editingId ? 'Actualizar' : 'Agregar Producto'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <h2>Inventario ({productos.length})</h2>
          {loading ? (
            <p className="empty-state">Cargando productos...</p>
          ) : productos.length === 0 ? (
            <p className="empty-state">No hay productos registrados.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td className="font-medium">{p.nombre}</td>
                      <td className="desc-cell">{p.descripcion || '-'}</td>
                      <td>${Number(p.precio).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${p.stock > 0 ? 'badge-ok' : 'badge-low'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button
                          className="btn btn-sm btn-edit"
                          onClick={() => handleEdit(p)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-delete"
                          onClick={() => handleDelete(p.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
