// Anonymous visit count: once a day, tell the server this device opened the
// app. The id is random, made on this device, and tied to nothing else.
const ID_KEY = 'tcn-device-id'
const DAY_KEY = 'tcn-last-visit'

export function recordVisit(): void {
  if (!import.meta.env.PROD) return
  try {
    if (!navigator.onLine) return
    const today = new Date().toISOString().slice(0, 10)
    if (localStorage.getItem(DAY_KEY) === today) return

    let id = localStorage.getItem(ID_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(ID_KEY, id)
    }

    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) localStorage.setItem(DAY_KEY, today)
      })
      .catch(() => {
        // Offline or blocked: try again the next time the app opens.
      })
  } catch {
    // Storage or crypto unavailable (private mode, old browser): skip counting.
  }
}
