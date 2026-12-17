import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'

interface UseBarcodeScanOptions {
  /** When false, the field will not auto-focus. */
  enabled?: boolean
  /** Called with the scanned code (Enter / scan complete). */
  onScan: (code: string) => void
}

/**
 * Keyboard-wedge barcode scanner support.
 * Scanners type characters quickly and usually send Enter.
 */
export function useBarcodeScan({ enabled = true, onScan }: UseBarcodeScanOptions) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan

  const focus = useCallback(() => {
    if (!enabled) return
    window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    focus()
  }, [enabled, focus])

  const submit = useCallback(
    (raw: string) => {
      const code = raw.trim()
      setValue('')
      if (!code) {
        focus()
        return
      }
      onScanRef.current(code)
      focus()
    },
    [focus],
  )

  const onChange = useCallback((next: string) => {
    setValue(next)
  }, [])

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        submit(value)
      }
    },
    [submit, value],
  )

  return {
    value,
    setValue: onChange,
    inputRef,
    onKeyDown,
    focus,
    submit,
  }
}
