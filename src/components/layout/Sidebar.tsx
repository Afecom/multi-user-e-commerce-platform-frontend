import { NavLink } from 'react-router-dom'
import {
  Squares2X2Icon,
  TagIcon,
  CubeTransparentIcon,
  ShoppingCartIcon,
  ArrowPathIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline'

const links = [
  { to: '/', label: 'Dashboard', icon: Squares2X2Icon },
  { to: '/categories', label: 'Categories', icon: TagIcon },
  { to: '/products', label: 'Products', icon: CubeTransparentIcon },
  { to: '/cart', label: 'Cart', icon: ShoppingCartIcon },
  { to: '/checkout', label: 'Checkout', icon: CreditCardIcon },
  { to: '/orders', label: 'Orders', icon: ArrowPathIcon }
]

const Sidebar = () => {
  return (
    <aside className="hidden w-60 border-r border-slate-200 bg-white/80 px-4 py-6 md:block">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-wide text-slate-500">Console</p>
        <h1 className="text-xl font-semibold text-slate-900">
          Multi-user Commerce
        </h1>
      </div>
      <nav className="space-y-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-slate-100 ${
                isActive
                  ? 'bg-slate-900 text-white hover:bg-slate-900'
                  : 'text-slate-600'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar

