import { IconBuildingStore, IconTrash } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { ApiError, apiFetch } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useStoreBranding } from '@/store/useStoreBranding'

type StoreForm = {
  name: string
  address: string
  phone: string
  tax: number
  currency: string
  receiptFooter: string
  cash: boolean
  card: boolean
  split: boolean
  logo: string | null
}

export function SettingsPage() {
  const token = useAuthStore((s) => s.token)
  const changePassword = useAuthStore((s) => s.changePassword)
  const admin = useAuthStore((s) => s.admin)
  const setBranding = useStoreBranding((s) => s.setBranding)

  const [store, setStore] = useState<StoreForm>({
    name: 'K-Yar Electronics',
    address: '',
    phone: '',
    tax: 8,
    currency: 'PKR',
    receiptFooter: 'Thank you for shopping at K-Yar Electronics',
    cash: true,
    card: true,
    split: true,
    logo: null,
  })
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwMessage, setPwMessage] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwLoading, setPwLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    void (async () => {
      try {
        const data = await apiFetch<{
          settings: {
            name: string
            address: string
            phone: string
            tax_percent: string | number
            currency: string
            receipt_footer: string
            accept_cash: boolean
            accept_card: boolean
            accept_split: boolean
            logo: string | null
          } | null
        }>('/settings', { token })
        const s = data.settings
        if (!s) return
        setStore({
          name: s.name,
          address: s.address || '',
          phone: s.phone || '',
          tax: Number(s.tax_percent) || 0,
          currency: s.currency || 'PKR',
          receiptFooter: s.receipt_footer || '',
          cash: s.accept_cash,
          card: s.accept_card,
          split: s.accept_split,
          logo: s.logo,
        })
        setBranding({
          name: s.name,
          logo: s.logo,
          address: s.address || '',
          phone: s.phone || '',
        })
      } catch {
        /* keep defaults */
      }
    })()
  }, [token, setBranding])

  const onLogoChange = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setSaveError('Please choose an image file for the store logo.')
      return
    }
    if (file.size > 1_500_000) {
      setSaveError('Logo must be under 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setStore((s) => ({ ...s, logo: String(reader.result) }))
      setSaveError('')
    }
    reader.readAsDataURL(file)
  }

  const save = async () => {
    if (!token) return
    setSaving(true)
    setSaveError('')
    try {
      const data = await apiFetch<{
        settings: {
          name: string
          logo: string | null
          address: string
          phone: string
        }
      }>('/settings', {
        method: 'PUT',
        token,
        body: JSON.stringify({
          name: store.name.trim() || 'K-Yar Electronics',
          address: store.address,
          phone: store.phone,
          taxPercent: store.tax,
          currency: store.currency,
          receiptFooter: store.receiptFooter,
          acceptCash: store.cash,
          acceptCard: store.card,
          acceptSplit: store.split,
          logo: store.logo,
        }),
      })
      setBranding({
        name: data.settings.name,
        logo: data.settings.logo,
        address: data.settings.address || store.address,
        phone: data.settings.phone || store.phone,
      })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setSaveError(
        err instanceof ApiError ? err.message : 'Failed to save settings.',
      )
    } finally {
      setSaving(false)
    }
  }

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError('')
    setPwMessage('')

    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.')
      return
    }

    setPwLoading(true)
    try {
      await changePassword(currentPassword, newPassword)
      setPwMessage('Password updated successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPwError(
        err instanceof ApiError
          ? err.message
          : 'Could not update password. Try again.',
      )
    } finally {
      setPwLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Store branding, profile, tax, payments, and admin security"
      />

      <div className="card-surface mb-4 space-y-4 p-4">
        <h3 className="font-semibold">Store Branding</h3>
        <p className="text-xs text-[var(--text-muted)]">
          Store name and logo appear on the admin login screen.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--light)]">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <IconBuildingStore size={40} className="text-primary" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Store Name</span>
              <input
                value={store.name}
                onChange={(e) =>
                  setStore((s) => ({ ...s, name: e.target.value }))
                }
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                placeholder="K-Yar Electronics"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Store Logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onLogoChange(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-[var(--text-muted)] file:mr-3 file:rounded-[5px] file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
              />
            </label>
            {store.logo ? (
              <Button
                type="button"
                variant="light"
                size="sm"
                onClick={() => setStore((s) => ({ ...s, logo: '' }))}
              >
                <IconTrash size={14} /> Remove logo
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card-surface space-y-3 p-4">
          <h3 className="font-semibold">Store Profile</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Address and phone appear on sale and stock-in invoices.
          </p>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Shop Address</span>
            <textarea
              value={store.address}
              onChange={(e) =>
                setStore((s) => ({ ...s, address: e.target.value }))
              }
              rows={3}
              placeholder="Street, city, area"
              className="w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 py-2 outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Phone Number</span>
            <input
              value={store.phone}
              onChange={(e) =>
                setStore((s) => ({ ...s, phone: e.target.value }))
              }
              placeholder="e.g. 0300-0000000"
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Receipt Footer</span>
            <input
              value={store.receiptFooter}
              onChange={(e) =>
                setStore((s) => ({ ...s, receiptFooter: e.target.value }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="card-surface space-y-3 p-4">
            <h3 className="font-semibold">Tax & Currency</h3>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Tax %</span>
              <input
                type="number"
                value={store.tax}
                onChange={(e) =>
                  setStore((s) => ({ ...s, tax: Number(e.target.value) || 0 }))
                }
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Currency</span>
              <select
                value={store.currency}
                onChange={(e) =>
                  setStore((s) => ({ ...s, currency: e.target.value }))
                }
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              >
                <option>PKR</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
            </label>
          </div>

          <div className="card-surface space-y-3 p-4">
            <h3 className="font-semibold">Payment Methods</h3>
            {(
              [
                ['cash', 'Cash'],
                ['card', 'Card'],
                ['split', 'Split'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={store[key]}
                  onChange={(e) =>
                    setStore((s) => ({ ...s, [key]: e.target.checked }))
                  }
                  className="accent-[var(--primary)]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {saveError ? (
        <p className="mt-3 text-sm text-danger">{saveError}</p>
      ) : null}

      <div className="mt-4 flex items-center gap-3">
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save Settings'}
        </Button>
        {saved ? (
          <span className="text-sm text-success">Settings saved</span>
        ) : null}
      </div>

      <form
        onSubmit={onChangePassword}
        className="card-surface mt-5 max-w-xl space-y-3 p-4"
      >
        <div>
          <h3 className="font-semibold">Change Admin Password</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Signed in as {admin?.email ?? 'admin'}
          </p>
        </div>

        {pwError ? (
          <div className="rounded-[5px] border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {pwError}
          </div>
        ) : null}
        {pwMessage ? (
          <div className="rounded-[5px] border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
            {pwMessage}
          </div>
        ) : null}

        <label className="block space-y-1 text-sm">
          <span className="font-medium">Current password</span>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            required
            autoComplete="current-password"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">New password</span>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            required
            autoComplete="new-password"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Confirm new password</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            required
            autoComplete="new-password"
          />
        </label>
        <Button type="submit" disabled={pwLoading}>
          {pwLoading ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </div>
  )
}
