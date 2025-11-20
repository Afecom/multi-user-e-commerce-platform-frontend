import { useAuthContext } from '../../context/AuthContext'

const cards = [
  {
    title: 'Categories',
    description: 'Create, update, and remove catalog categories.',
    href: '/categories'
  },
  {
    title: 'Products',
    description:
      'Manage seller inventory, pricing, stock, and category mappings.',
    href: '/products'
  },
  {
    title: 'Cart & Checkout',
    description: 'Test user carts, cart items, and initiate checkout flows.',
    href: '/cart'
  },
  {
    title: 'Order history',
    description: 'Inspect completed checkouts tied to the logged-in user.',
    href: '/orders'
  }
]

const DashboardPage = () => {
  const { user } = useAuthContext()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Welcome back</p>
        <h1 className="text-3xl font-semibold text-slate-900">
          {user?.first_name} {user?.last_name}
        </h1>
        <p className="text-sm text-slate-500">
          Use the panels below to exercise every backend endpoint.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <a
            key={card.title}
            href={card.href}
            className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300"
          >
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {card.title}
            </p>
            <p className="mt-2 text-sm text-slate-600">{card.description}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export default DashboardPage

