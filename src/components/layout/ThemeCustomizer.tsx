import { IconSettings, IconX } from '@tabler/icons-react'
import { useLayoutStore } from '@/store/useLayoutStore'
import {
  useThemeStore,
  type SidebarColor,
  type ThemeColor,
  type ThemeMode,
} from '@/store/useThemeStore'

const themeColors: { id: ThemeColor; hex: string }[] = [
  { id: 'blue', hex: '#1F6DB2' },
  { id: 'green', hex: '#0D7858' },
  { id: 'orange', hex: '#E85D04' },
  { id: 'purple', hex: '#7B2CBF' },
  { id: 'teal', hex: '#0D9488' },
]

export function ThemeCustomizer() {
  const { customizerOpen, toggleCustomizer, setCustomizerOpen } = useLayoutStore()
  const {
    mode,
    sidebarColor,
    themeColor,
    setMode,
    setSidebarColor,
    setThemeColor,
  } = useThemeStore()

  return (
    <>
      <button
        type="button"
        onClick={toggleCustomizer}
        className="fixed top-1/2 right-0 z-[60] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-l-[5px] bg-primary text-white shadow-md"
        aria-label="Open theme customizer"
      >
        <IconSettings size={18} className="animate-spin [animation-duration:3s]" />
      </button>

      {customizerOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-[70] bg-black/30"
          aria-label="Close customizer overlay"
          onClick={() => setCustomizerOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed top-0 right-0 z-[80] flex h-dvh w-[300px] flex-col border-l border-[var(--border-color)] bg-[var(--card-bg)] shadow-xl transition-transform duration-200 ${
          customizerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
          <h3 className="font-semibold text-[var(--text)]">Theme Customizer</h3>
          <button
            type="button"
            onClick={() => setCustomizerOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-[5px] hover:bg-[var(--light)]"
          >
            <IconX size={18} />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-4">
          <section>
            <h4 className="mb-3 text-sm font-semibold text-[var(--text)]">Color Mode</h4>
            <div className="grid grid-cols-2 gap-2">
              {(['light', 'dark'] as ThemeMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-[5px] border px-3 py-2 text-sm capitalize ${
                    mode === m
                      ? 'border-primary bg-[rgba(var(--primary-rgb),0.1)] text-primary'
                      : 'border-[var(--border-color)] text-[var(--text)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-3 text-sm font-semibold text-[var(--text)]">Sidebar Color</h4>
            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as SidebarColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSidebarColor(c)}
                  className={`rounded-[5px] border px-3 py-2 text-sm capitalize ${
                    sidebarColor === c
                      ? 'border-primary bg-[rgba(var(--primary-rgb),0.1)] text-primary'
                      : 'border-[var(--border-color)] text-[var(--text)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-3 text-sm font-semibold text-[var(--text)]">Theme Colors</h4>
            <div className="flex flex-wrap gap-2">
              {themeColors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setThemeColor(c.id)}
                  className={`h-9 w-9 rounded-full border-2 ${
                    themeColor === c.id ? 'border-[var(--text)]' : 'border-transparent'
                  }`}
                  style={{ background: c.hex }}
                  aria-label={c.id}
                />
              ))}
            </div>
          </section>
        </div>
      </aside>
    </>
  )
}
