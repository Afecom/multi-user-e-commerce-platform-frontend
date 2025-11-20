import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import type { Category } from '../../types/api'

interface CreateCategoryForm {
  seller_id: string
  name: string
  description: string
  product_ids: string
}

interface UpdateCategoryForm {
  id: string
  name: string
  description: string
  seller_profiles_id: string
  product_ids: string
}

const emptyCreate: CreateCategoryForm = {
  seller_id: '',
  name: '',
  description: '',
  product_ids: ''
}

const emptyUpdate: UpdateCategoryForm = {
  id: '',
  name: '',
  description: '',
  seller_profiles_id: '',
  product_ids: ''
}

const CategoriesPage = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [createForm, setCreateForm] = useState<CreateCategoryForm>(emptyCreate)
  const [updateForm, setUpdateForm] = useState<UpdateCategoryForm>(emptyUpdate)
  const [deleteId, setDeleteId] = useState('')
  const queryClient = useQueryClient()

  const categoryQuery = useQuery({
    queryKey: ['category', selectedCategoryId],
    queryFn: async () => {
      const { data } = await api.get<{ category: Category; message: string }>(
        `/categories/${selectedCategoryId}`
      )
      return data.category
    },
    enabled: Boolean(selectedCategoryId)
  })

  const createMutation = useMutation({
    mutationFn: async (payload: CreateCategoryForm) => {
      const body = {
        seller_id: payload.seller_id || undefined,
        name: payload.name,
        description: payload.description || undefined,
        product_ids: payload.product_ids
          ? payload.product_ids
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean)
          : undefined
      }
      const { data } = await api.post<{ category: Category }>(
        '/categories',
        body
      )
      return data.category
    },
    onSuccess: () => {
      setCreateForm(emptyCreate)
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (payload: UpdateCategoryForm) => {
      if (!payload.id) throw new Error('Category id is required')
      const body = {
        name: payload.name || undefined,
        description: payload.description || undefined,
        seller_profiles_id: payload.seller_profiles_id || undefined,
        product_ids: payload.product_ids
          ? payload.product_ids
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean)
          : undefined
      }
      const { data } = await api.patch<{ category: Category }>(
        `/categories/${payload.id}`,
        body
      )
      return data.category
    },
    onSuccess: (_, variables) => {
      if (variables.id === selectedCategoryId) {
        queryClient.invalidateQueries({
          queryKey: ['category', selectedCategoryId]
        })
      }
      setUpdateForm(emptyUpdate)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/categories/${id}`)
    },
    onSuccess: (_, id) => {
      if (id === selectedCategoryId) {
        setSelectedCategoryId('')
      }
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
          Categories follow backend validation rules (name min length of 5,
          optional seller/product relations).
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Categories</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Create category
          </h2>
          <p className="text-sm text-slate-500">
            Provide optional seller id and comma separated product ids to link.
          </p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              createMutation.mutate(createForm)
            }}
          >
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
                Description
              </label>
              <textarea
                name="description"
                value={createForm.description}
                onChange={handleCreateChange}
                rows={3}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Seller profile id (optional)
              </label>
              <input
                name="seller_id"
                value={createForm.seller_id}
                onChange={handleCreateChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Product ids (comma separated)
              </label>
              <input
                name="product_ids"
                value={createForm.product_ids}
                onChange={handleCreateChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create category'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Fetch category
          </h2>
          <p className="text-sm text-slate-500">
            Uses GET /categories/:id with validation powered by Zod and Express.
          </p>
          <div className="mt-4 space-y-3">
            <input
              placeholder="Category id..."
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            {categoryQuery.isFetching && (
              <p className="text-sm text-slate-500">Loading...</p>
            )}
            {categoryQuery.error && (
              <p className="text-sm text-red-600">
                {(categoryQuery.error as Error).message}
              </p>
            )}
            {categoryQuery.data && (
              <pre className="rounded-lg bg-slate-900/90 p-4 text-xs text-slate-100">
                {JSON.stringify(categoryQuery.data, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Update category
          </h2>
          <p className="text-sm text-slate-500">
            PATCH /categories/:id — send only the fields you want to change.
          </p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              updateMutation.mutate(updateForm)
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category id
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
                Product ids (comma separated)
              </label>
              <input
                name="product_ids"
                value={updateForm.product_ids}
                onChange={handleUpdateChange}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Updating...' : 'Update category'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Delete category
          </h2>
          <p className="text-sm text-slate-500">
            DELETE /categories/:id enforces seller/admin authorization.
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
                Category id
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
              {deleteMutation.isPending ? 'Deleting...' : 'Delete category'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default CategoriesPage

