import { useEffect, useMemo, useState } from 'react';
import CoffeeBeanIcon from '../components/CoffeeBeanIcon';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ProductFormModal from '../components/ProductFormModal';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../api/productsApi';

const PRODUCTS_LIMIT = 10;

function getErrorMessage(error) {
  const details = Array.isArray(error?.payload?.details)
    ? error.payload.details.map((detail) => detail.message || JSON.stringify(detail)).join(' ')
    : '';

  if (error?.status === 401) {
    return 'Sesion invalida o faltante. Inicia sesion nuevamente.';
  }

  if (error?.status === 403) {
    return 'Solo un administrador puede realizar esta accion.';
  }

  if (error?.status === 404) {
    return 'El producto no existe o ya fue eliminado.';
  }

  return details || error?.message || 'No se pudo completar la accion.';
}

function validateProductForm(values) {
  const name = values.name.trim();
  const price = Number(values.price);
  const stock = Number(values.stock);

  if (!name) {
    return 'El nombre es obligatorio.';
  }

  if (name.length > 100) {
    return 'El nombre debe tener 100 caracteres o menos.';
  }

  if (values.price === '' || !Number.isFinite(price) || price <= 0) {
    return 'El precio debe ser un numero mayor a 0.';
  }

  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) {
    return 'El stock debe ser un entero mayor o igual a 0.';
  }

  return '';
}

function buildProductPayload(values) {
  return {
    name: values.name.trim(),
    price: Number(values.price),
    stock: Number(values.stock),
  };
}

export default function ProductsPage({ user }) {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [formState, setFormState] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const isAdmin = user?.role === 'admin';
  const canMutateProducts = isAdmin;

  async function loadProducts(params = {}) {
    setIsLoading(true);
    setError('');

    try {
      const response = await getProducts({ limit: PRODUCTS_LIMIT, ...params });
      setProducts(Array.isArray(response.data) ? response.data : []);
      setMeta({
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.total_pages,
      });
    } catch (productsError) {
      setError(productsError.message || 'No se pudieron cargar productos.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const query = searchTerm.trim();
    const timeoutId = setTimeout(() => {
      loadProducts(query ? { q: query, page } : { page });
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, page]);

  const permissionMessage = useMemo(() => {
    if (isAdmin) {
      return '';
    }

    return 'Solo un administrador puede crear, editar o eliminar productos.';
  }, [isAdmin]);

  function openCreateModal() {
    if (!canMutateProducts) {
      setError('Solo un administrador puede realizar esta accion.');
      return;
    }

    setFormError('');
    setFormState({ mode: 'create', product: null });
  }

  function openEditModal(product) {
    if (!canMutateProducts) {
      setError('Solo un administrador puede realizar esta accion.');
      return;
    }

    setFormError('');
    setFormState({ mode: 'edit', product });
  }

  function openDeleteModal(product) {
    if (!canMutateProducts) {
      setError('Solo un administrador puede realizar esta accion.');
      return;
    }

    setDeleteError('');
    setProductToDelete(product);
  }

  async function handleSaveProduct(values) {
    const validationError = validateProductForm(values);

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSaving(true);
    setFormError('');
    setSuccessMessage('');

    try {
      const payload = buildProductPayload(values);

      if (formState.mode === 'edit') {
        await updateProduct(formState.product.id, payload);
        setSuccessMessage('Producto actualizado correctamente.');
      } else {
        await createProduct(payload);
        setSuccessMessage('Producto creado correctamente.');
      }

      setFormState(null);
      await loadProducts(searchTerm.trim() ? { q: searchTerm.trim(), page } : { page });
    } catch (saveError) {
      setFormError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProduct() {
    if (!productToDelete) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');
    setSuccessMessage('');

    try {
      await deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setSuccessMessage('Producto eliminado correctamente.');
      await loadProducts(searchTerm.trim() ? { q: searchTerm.trim(), page } : { page });
    } catch (deleteProductError) {
      setDeleteError(getErrorMessage(deleteProductError));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <h2 className="heading-title">
            <CoffeeBeanIcon className="heading-bean" />
            Productos
          </h2>
          <p>Administra el catalogo de productos del punto de venta.</p>
        </div>

        {isAdmin && (
          <button type="button" onClick={openCreateModal}>
            Nuevo producto
          </button>
        )}
      </div>

      {permissionMessage && <p className="session-required-message">{permissionMessage}</p>}
      {successMessage && <p className="session-banner">{successMessage}</p>}

      <label className="search-field">
        Buscar productos
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setPage(1);
          }}
          placeholder="Buscar producto por nombre..."
        />
      </label>

      {isLoading && <p>Cargando productos...</p>}
      {error && <p className="error-message">{error}</p>}

      {!isLoading && !error && (
        <>
          <div className="admin-products-list">
            <div className="admin-product-row header-row">
              <span>Producto</span>
              <span>Precio</span>
              <span>Stock</span>
              {isAdmin && <span>Acciones</span>}
            </div>

            {products.map((product) => (
              <article className="admin-product-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <small>ID: {product.id}</small>
                </div>
                <span>${Number(product.price).toFixed(2)}</span>
                <span>{product.stock}</span>
                {isAdmin && (
                  <div className="row-actions">
                    <button type="button" className="secondary-button" onClick={() => openEditModal(product)}>
                      Editar
                    </button>
                    <button type="button" className="link-button" onClick={() => openDeleteModal(product)}>
                      Eliminar
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>

          {products.length === 0 && <p className="empty-state">No hay productos para mostrar.</p>}

          <div className="meta-row pagination-row">
            <span>Total de productos: {meta.total ?? '-'}</span>
            <span>Pagina actual: {meta.page ?? '-'}</span>
            <span>Total de paginas: {meta.totalPages ?? '-'}</span>
            <span>Limite actual: {meta.limit ?? PRODUCTS_LIMIT}</span>
            <div className="pagination-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                disabled={(meta.page ?? page) <= 1 || isLoading}
              >
                Anterior
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setPage((currentPage) => currentPage + 1)}
                disabled={(meta.page ?? page) >= (meta.totalPages ?? 1) || isLoading}
              >
                Siguiente
              </button>
            </div>
          </div>
        </>
      )}

      {formState && (
        <ProductFormModal
          mode={formState.mode}
          product={formState.product}
          error={formError}
          isSubmitting={isSaving}
          onCancel={() => setFormState(null)}
          onSubmit={handleSaveProduct}
        />
      )}

      {productToDelete && (
        <ConfirmDeleteModal
          product={productToDelete}
          error={deleteError}
          isSubmitting={isDeleting}
          onCancel={() => setProductToDelete(null)}
          onConfirm={handleDeleteProduct}
        />
      )}
    </section>
  );
}
