import { useEffect, useId, useRef } from 'react'

function AttendanceQrScanner({ isActive, onScan, onError }) {
  const elementId = `attendance-qr-${useId().replaceAll(':', '')}`
  const callbacks = useRef({ onScan, onError })

  useEffect(() => {
    callbacks.current = { onScan, onError }
  }, [onScan, onError])

  useEffect(() => {
    if (!isActive) return undefined

    let scanner
    let disposed = false
    let started = false

    import('html5-qrcode').then(({ Html5Qrcode }) => {
      if (disposed) return undefined
      scanner = new Html5Qrcode(elementId)
      return scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (!disposed) callbacks.current.onScan(decodedText)
        },
      ).then(() => {
        started = true
        if (disposed && scanner.isScanning) {
          return scanner.stop().then(() => scanner.clear())
        }
        return undefined
      })
    }).catch((error) => {
      if (!disposed) callbacks.current.onError(error.message)
    })

    return () => {
      disposed = true
      if (scanner && started && scanner.isScanning) {
        scanner.stop()
          .then(() => scanner.clear())
          .catch((error) => console.error('Could not stop the attendance QR scanner:', error))
      }
    }
  }, [elementId, isActive])

  return <div id={elementId} className="mx-auto min-h-64 w-full max-w-sm overflow-hidden rounded-xl bg-slate-950" aria-label="QR code camera scanner" />
}

export default AttendanceQrScanner
