import { IconChevronDown, IconBolt } from '@tabler/icons-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { mainNav } from '@/data/nav'
import { useLayoutStore } from '@/store/useLayoutStore'
import { NavIcon } from './navIcons'

export function Sidebar() {
  const { sidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } =
    useLayoutStore()
  const location = useLocation()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Sale: true,
    Catalog: true,
    Stock: true,
  })

  const width = sidebarCollapsed ? 'var(--sidenav-width-sm)' : 'var(--sidenav-width)'

  const toggleGroup = (label: string) =>
    setOpenGroups((s) => ({ ...s, [label]: !s[label] }))

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-[5px] px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-primary !text-white'
        : 'text-white/90 hover:bg-white/10 hover:!text-white'
    } ${sidebarCollapsed ? 'justify-center px-2' : ''}`

  return (
    <>
      {mobileSidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`sidebar-nav fixed top-0 left-0 z-50 flex h-dvh flex-col border-r border-white/5 text-white transition-all duration-200 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          width,
          background: 'var(--menu-bg)',
          color: '#ffffff',
        }}
      >
        <div
          className={`flex h-[var(--topbar-height)] items-center border-b border-white/10 ${
            sidebarCollapsed ? 'justify-center px-2' : 'gap-2 px-4'
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[5px] bg-primary text-white">
            <IconBolt size={20} />
          </span>
          {!sidebarCollapsed ? (
            <div className="leading-tight">
              <p className="text-sm font-bold text-white">K-Yar Electronics</p>
              <p className="text-[10px] text-white/70">PentaPOS</p>
            </div>
          ) : null}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {mainNav.map((item) => {
            if (item.children) {
              const open = openGroups[item.label]
              const childActive = item.children.some((c) => location.pathname === c.path)
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.label)}
                    className={`flex w-full items-center gap-3 rounded-[5px] px-3 py-2.5 text-sm font-medium transition ${
                      childActive
                        ? 'bg-white/10 !text-white'
                        : 'text-white/90 hover:bg-white/10 hover:!text-white'
                    } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                    title={item.label}
                  >
                    <span className="text-white">
                      <NavIcon name={item.icon} />
                    </span>
                    {!sidebarCollapsed ? (
                      <>
                        <span className="flex-1 text-left text-white">{item.label}</span>
                        <IconChevronDown
                          size={16}
                          className={`text-white transition ${open ? 'rotate-180' : ''}`}
                        />
                      </>
                    ) : null}
                  </button>
                  {open && !sidebarCollapsed ? (
                    <div className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-3">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          onClick={() => setMobileSidebarOpen(false)}
                          className={({ isActive }) =>
                            `block rounded-[5px] px-3 py-2 text-sm font-medium ${
                              isActive
                                ? 'bg-primary !text-white'
                                : 'text-white/85 hover:bg-white/10 hover:!text-white'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            }

            return (
              <NavLink
                key={item.path}
                to={item.path!}
                end={item.path === '/'}
                title={item.label}
                onClick={() => setMobileSidebarOpen(false)}
                className={linkClass}
              >
                <span className="text-inherit">
                  <NavIcon name={item.icon} />
                </span>
                {!sidebarCollapsed ? (
                  <span className="text-inherit">{item.label}</span>
                ) : null}
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
