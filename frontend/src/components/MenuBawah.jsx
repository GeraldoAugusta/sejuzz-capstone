import { NavLink } from 'react-router-dom'
import Ikon from './Ikon'

/** Menu bawah — hanya tampil di HP (di desktop pakai menu atas). */
export default function MenuBawah({ menu }) {
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-garis bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {menu.map((m) => (
        <NavLink
          key={m.path}
          to={m.path}
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-2 text-[10px] font-extrabold ${
              isActive ? 'text-brand-500' : 'text-tinta-700/70'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`grid h-8 w-11 place-items-center rounded-full transition ${isActive ? 'bg-brand-100' : ''}`}>
                <Ikon nama={m.ikon} className="h-[22px] w-[22px]" />
              </span>
              {m.labelPendek ?? m.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
