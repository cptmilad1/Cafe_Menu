import { selectItemCount, useOrderStore } from '../../order/store/orderStore'
import { useAuthStore } from '../../auth/store'
import { GoSignIn } from "react-icons/go";
import { GoSignOut } from "react-icons/go";
import { MdDashboard } from "react-icons/md"
import { CgProfile } from "react-icons/cg";


const links = [
  { href: '#entrance', label: 'Entrance' },
  { href: '#menu', label: 'Menu' },
  { href: '#order', label: 'Order' },
  { href: '#barista', label: 'Barista' },
]

const SiteHeader = () => {
  const count = useOrderStore(selectItemCount)
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)

  return (
    <header className="glass fixed inset-x-3 top-3 z-50 rounded-full px-5 py-2">
      <nav aria-label="Café chapters" className="flex items-center justify-between gap-4">
        <a href="#entrance" className="font-display text-lg">
          Cafe Lux
        </a>
        <ul className="hidden gap-5 text-sm font-semibold sm:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="hover:text-caramel-400">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center w-5/10 gap-3 justify-center">
          {isAuthenticated ? (
            <div className="flex items-center justify-between gap-6">
              <span className="text-sm cursor-grab text-crema-200 flex justify-center items-center gap-1">
                <CgProfile size={20}/>
                {user?.full_name || user?.email}
              </span>
              <button
                onClick={logout}
                className="text-xs cursor-pointer text-ember-400 hover:text-ember-300"
              >
                <GoSignOut size={20}/>
              </button>
              {['admin', 'manager', 'cashier'].includes(user?.role) && (
                <a href="#/dashboard" className="text-xs text-caramel-400 hover:underline">
                  <MdDashboard size={20}/>
                </a>
              )}
            </div>
          ) : (
            <button
              onClick={() => (window.location.hash = '#/login')}
              className="text-xs cursor-pointer text-crema-200 hover:text-caramel-400"
            >
              <GoSignIn size={25}/>
            </button>
          )}
        </div>
          <a
            href="#order"
            className="inline-flex min-h-11 items-center rounded-full bg-caramel-400 px-4 text-sm font-semibold text-roast-950"
          >
            Order <span aria-live="polite" className="ml-2">({count})</span>
            <span className="sr-only"> items in your order</span>
          </a>
      </nav>
    </header>
  )
}

export default SiteHeader
