import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import type { Product } from '../../types/api'

interface ProductForm {
  seller_profiles_id: string
  name: string
  description: string
  stock: string
  image_URL: string
  price: string
  category_ids: string
}

interface UpdateProductForm extends ProductForm {
  id: string
}

const defaultCreate: ProductForm = {
  seller_profiles_id: '',
  name: '',
  description: '',
  stock: '',
  image_URL: '',
  price: '',
  category_ids: ''
}

const defaultUpdate: UpdateProductForm = {
  id: '',
  ...defaultCreate
}

const ProductsPage = () => {
  const [productId, setProductId] = useState('')
  const [createForm, setCreateForm] = useState<ProductForm>(defaultCreate)
  const [updateForm, setUpdateForm] = useState<UpdateProductForm>(
    defaultUpdate
  )
  const [deleteId, setDeleteId] = useState('')
  const queryClient = useQueryClient()

  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const { data } = await api.get<{ product: Product }>(
        `/products/${productId}`
      )
      return data.product
    },
    enabled: Boolean(productId)
  })

  const createMutation = useMutation({
    mutationFn: async (payload: ProductForm) => {
      const body = {
        ...payload,
        stock: payload.stock ? Number(payload.stock) : undefined,
        price: payload.price ? Number(payload.price) : 0,
        category_ids: payload.category_ids
          ? payload.category_ids
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean)
          : undefined
      }
      const { data } = await api.post<{ product: Product }>(
        '/products',
        body
      )
      return data.product
    },
    onSuccess: () => {
      setCreateForm(defaultCreate)
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (payload: UpdateProductForm) => {
      if (!payload.id) throw new Error('Product id is required')
      const { id, ...rest } = payload
      const body = {
        ...rest,
        stock: rest.stock ? Number(rest.stock) : undefined,
        price: rest.price ? Number(rest.price) : undefined,
        category_ids: rest.category_ids
          ? rest.category_ids
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean)
          : undefined
      }
      const { data } = await api.patch<{ product: Product }>(
        `/products/${id}`,
        body
      )
      return data.product
    },
    onSuccess: (_, variables) => {
      if (variables.id === productId) {
        queryClient.invalidateQueries({ queryKey: ['product', productId] })
      }
      setUpdateForm(defaultUpdate)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/products/${id}`)
    },
    onSuccess: (_, id) => {
      if (id === productId) setProductId('')
      setDeleteId('')
    }
  })

  const handleCreateChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target
    setCreateForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleUpdateChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target
    setUpdateForm((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-slate-500">
          Product operations require seller/admin authorization. Provide the
          proper JWT via login.
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Products</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Create product
          </h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              createMutation.mutate(createForm)
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Seller profile id
                </label>
                <input
                  name="seller_profiles_id"
                  value={createForm.seller_profiles_id}
                  onChange={handleCreateChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  name="name"
                  value={createForm.name}
                  onChange={handleCreateChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Stock (optional)
                </label>
                <input
                  name="stock"
                  value={createForm.stock}
                  onChange={handleCreateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Price
                </label>
                <input
                  name="price"
                  value={createForm.price}
                  onChange={handleCreateChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Image URL
                </label>
                <input
                  name="image_URL"
                  value={createForm.image_URL}
                  onChange={handleCreateChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Description (min 20 chars)
              </label>
              <textarea
                name="description"
                value={createForm.description}
                onChange={handleCreateChange}
                rows={3}
                required
                minLength={20}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category ids (comma separated)
              </label>
              <input
                name="category_ids"
                value={createForm.category_ids}
                onChange={handleCreateChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {createMutation.isPending ? 'Creating...' : 'Create product'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Fetch product</h2>
          <p className="text-sm text-slate-500">
            GET /products/:id returns the product payload, including seller
            metadata.
          </p>
          <div className="mt-4 space-y-3">
            <input
              placeholder="Product id..."
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            {productQuery.isFetching && (
              <p className="text-sm text-slate-500">Loading...</p>
            )}
            {productQuery.data && (
              <pre className="rounded-lg bg-slate-900/90 p-4 text-xs text-slate-100">
                {JSON.stringify(productQuery.data, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Update product
          </h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              updateMutation.mutate(updateForm)
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Product id
                </label>
                <input
                  name="id"
                  value={updateForm.id}
                  onChange={handleUpdateChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Seller profile id
                </label>
                <input
                  name="seller_profiles_id"
                  value={updateForm.seller_profiles_id}
                  onChange={handleUpdateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  name="name"
                  value={updateForm.name}
                  onChange={handleUpdateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Stock
                </label>
                <input
                  name="stock"
                  value={updateForm.stock}
                  onChange={handleUpdateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Price
                </label>
                <input
                  name="price"
                  value={updateForm.price}
                  onChange={handleUpdateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Image URL
                </label>
                <input
                  name="image_URL"
                  value={updateForm.image_URL}
                  onChange={handleUpdateChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                name="description"
                value={updateForm.description}
                onChange={handleUpdateChange}
                rows={3}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category ids
              </label>
              <input
                name="category_ids"
                value={updateForm.category_ids}
                onChange={handleUpdateChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Updating...' : 'Update product'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Delete product
          </h2>
          <p className="text-sm text-slate-500">
            DELETE /products/:id — sellers can only delete their own inventory.
          </p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              deleteMutation.mutate(deleteId)
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Product id
              </label>
              <input
                value={deleteId}
                onChange={(e) => setDeleteId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={deleteMutation.isPending}
              className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete product'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default ProductsPage

