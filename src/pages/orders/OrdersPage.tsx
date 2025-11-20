import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import type { Order } from '../../types/api'
import { useAuthContext } from '../../context/AuthContext'

const OrdersPage = () => {
  const { user } = useAuthContext()

  const ordersQuery = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      const { data } = await api.get<{ orders: Order[] }>(
        `/orders/user/${user!.id}`
      )
      return data.orders
    },
    enabled: Boolean(user?.id)
  })

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-slate-500">
          Orders are returned by GET /orders/user/:user_id. Each order includes
          totals and status values from Prisma enums.
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">
          Order history
        </h1>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Orders</h2>
            <p className="text-sm text-slate-500">
              Includes status, amount, and timestamps.
            </p>
          </div>
          <button
            onClick={() => ordersQuery.refetch()}
            className="rounded-md border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            Refresh
          </button>
        </div>
        <div className="mt-4">
          {ordersQuery.isLoading && (
            <p className="text-sm text-slate-500">Loading orders...</p>
          )}
          {ordersQuery.error && (
            <p className="text-sm text-red-600">
              {(ordersQuery.error as Error).message}
            </p>
          )}
          {ordersQuery.data?.length ? (
            <div className="space-y-4">
              {ordersQuery.data.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Order #{order.id}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        ${Number(order.total_amount).toFixed(2)}
                      </p>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        {order.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !ordersQuery.isLoading && (
              <p className="text-sm text-slate-500">No orders yet.</p>
            )
          )}
        </div>
      </section>
    </div>
  )
}

export default OrdersPage

