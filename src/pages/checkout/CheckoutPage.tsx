import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import type { Cart } from '../../types/api'
import { useAuthContext } from '../../context/AuthContext'

const CheckoutPage = () => {
  const { user } = useAuthContext()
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

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const body = { user_id: user!.id }
      const { data } = await api.post('/orders/checkout', body)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['orders', user?.id] })
    }
  })

  const activeCart = cartQuery.data?.find((cart) => cart.status === 'active')

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-slate-500">
          Checkout posts the current user_id to /orders/checkout, which builds
          order + order_items and flips cart status to checked_out.
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">Checkout</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Order summary
          </h2>
          {cartQuery.isLoading && (
            <p className="text-sm text-slate-500">Loading cart...</p>
          )}
          {!activeCart && !cartQuery.isLoading && (
            <p className="text-sm text-slate-500">No active cart detected.</p>
          )}
          {activeCart && (
            <div className="mt-4 space-y-4">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="pb-2">Product ID</th>
                    <th className="pb-2">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeCart.cart_items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3">
                        <p className="font-mono text-xs text-slate-600">
                          {item.product_id}
                        </p>
                      </td>
                      <td className="py-3">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                Detailed totals are calculated server-side during checkout.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Trigger checkout
          </h2>
          <p className="text-sm text-slate-500">
            1. Ensures an active cart exists. 2. Creates order + order_items. 3.
            Marks cart as checked_out.
          </p>
          <div className="mt-4 space-y-4">
            <button
              onClick={() => checkoutMutation.mutate()}
              disabled={!activeCart || checkoutMutation.isPending}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {checkoutMutation.isPending ? 'Processing...' : 'Checkout now'}
            </button>
            {checkoutMutation.data && (
              <p className="text-sm text-green-600">
                Order placed successfully! Order ID:{' '}
                <span className="font-mono">
                  {checkoutMutation.data.order?.id ?? 'N/A'}
                </span>
              </p>
            )}
            {checkoutMutation.error && (
              <p className="text-sm text-red-600">
                {(checkoutMutation.error as Error).message}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default CheckoutPage

