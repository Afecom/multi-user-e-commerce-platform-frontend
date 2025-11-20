import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import type { Cart } from '../../types/api'
import { useAuthContext } from '../../context/AuthContext'

const CartPage = () => {
  const { user } = useAuthContext()
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [cartIdToDelete, setCartIdToDelete] = useState('')
  const queryClient = useQueryClient()

  const cartQuery = useQuery({
    queryKey: ['cart', user?.id],
    queryFn: async () => {
      const { data } = await api.get<{ cart: Cart[] }>(
        `/carts/user/${user!.id}`
      )
      return data.cart
    },
    enabled: Boolean(user?.id)
  })

  const addItemMutation = useMutation({
    mutationFn: async () => {
      if (!productId) throw new Error('Product id is required')
      const body = {
        user_id: user!.id,
        product_id: productId,
        quantity: Number(quantity)
      }
      const { data } = await api.post('/carts', body)
      return data
    },
    onSuccess: () => {
      setProductId('')
      setQuantity(1)
      queryClient.invalidateQueries({ queryKey: ['cart', user?.id] })
    }
  })

  const deleteCartMutation = useMutation({
    mutationFn: async (cartId: string) => {
      await api.delete(`/carts/${cartId}`)
    },
    onSuccess: () => {
      setCartIdToDelete('')
      queryClient.invalidateQueries({ queryKey: ['cart', user?.id] })
    }
  })

  const activeCart = cartQuery.data?.find((cart) => cart.status === 'active')

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-slate-500">
          Cart endpoints let customers add products, inspect cart contents, and
          delete carts entirely. Quantity updates overwrite the existing
          cart_item when the same product is provided.
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Cart</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Add or update cart item
          </h2>
          <p className="text-sm text-slate-500">
            POST /carts will create an active cart if one does not exist, then
            either insert or update the cart_item.
          </p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              addItemMutation.mutate()
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Product id
              </label>
              <input
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => {
                  const next = Number(e.target.value)
                  setQuantity(Number.isNaN(next) ? 1 : next)
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={addItemMutation.isPending}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {addItemMutation.isPending ? 'Saving...' : 'Add to cart'}
            </button>
            {addItemMutation.error && (
              <p className="text-sm text-red-600">
                {(addItemMutation.error as Error).message}
              </p>
            )}
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Delete cart
          </h2>
          <p className="text-sm text-slate-500">
            DELETE /carts/:id removes the cart entirely (status 203). Useful for
            admin cleanup scenarios.
          </p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!cartIdToDelete) return
              deleteCartMutation.mutate(cartIdToDelete)
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Cart id
              </label>
              <input
                value={cartIdToDelete}
                onChange={(e) => setCartIdToDelete(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={deleteCartMutation.isPending}
              className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              {deleteCartMutation.isPending ? 'Deleting...' : 'Delete cart'}
            </button>
            {deleteCartMutation.error && (
              <p className="text-sm text-red-600">
                {(deleteCartMutation.error as Error).message}
              </p>
            )}
          </form>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Active cart
            </h2>
            <p className="text-sm text-slate-500">
              GET /carts/user/:user_id includes user + cart_items relationships.
            </p>
          </div>
          <button
            className="rounded-md border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ['cart', user?.id] })
            }
          >
            Refresh
          </button>
        </div>
        <div className="mt-4">
          {cartQuery.isLoading && (
            <p className="text-sm text-slate-500">Loading cart...</p>
          )}
          {cartQuery.error && (
            <p className="text-sm text-red-600">
              {(cartQuery.error as Error).message}
            </p>
          )}
          {activeCart ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-700">
                  Cart ID: <span className="font-mono">{activeCart.id}</span>
                </p>
                <p className="text-sm text-slate-500">
                  Status: {activeCart.status}
                </p>
              </div>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="pb-2">Product ID</th>
                    <th className="pb-2">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeCart.cart_items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 font-mono text-xs text-slate-600">
                        {item.product_id}
                      </td>
                      <td className="py-3">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <pre className="rounded-lg bg-slate-900/90 p-4 text-xs text-slate-100">
                {JSON.stringify(activeCart, null, 2)}
              </pre>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No active cart for this user yet.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

export default CartPage

