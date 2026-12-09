import { useState } from 'react'

const DONE_KEY = 'tcn-updates-signup'

function alreadySignedUp(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === '1'
  } catch {
    return false
  }
}

export function UpdatesSignup() {
  const [done, setDone] = useState(alreadySignedUp)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [boatType, setBoatType] = useState('')
  const [draft, setDraft] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    // Netlify Forms: the hidden "updates-signup" form in index.html registers
    // these fields at deploy time. Add a field here and it must be added there.
    const body = new URLSearchParams()
    body.append('form-name', 'updates-signup')
    body.append('bot-field', '') // honeypot: must be present and empty
    body.append('email', email.trim())
    body.append('boatType', boatType)
    body.append('draft', draft)

    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      })
      if (res.ok) {
        try {
          localStorage.setItem(DONE_KEY, '1')
        } catch {
          // Private mode: the thank-you just won't be remembered.
        }
        setDone(true)
      } else {
        setError('That did not go through. Please try again later.')
      }
    } catch {
      setError('No connection. Please try again when you are online.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-4">
        <h3 className="font-semibold text-emerald-800">You're on the list</h3>
        <p className="text-sm text-emerald-700 mt-1">
          Thanks! We'll email you when the app adds cuts or its slack predictions get better.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
      <div>
        <h3 className="font-semibold text-slate-800">Get updates</h3>
        <p className="text-sm text-slate-600 mt-1">
          Leave your email and we'll tell you when we add cuts or sharpen the slack
          predictions. A few emails a season.
        </p>
      </div>

      <label className="block">
        <span className="text-[12px] font-medium text-slate-500 uppercase tracking-wide">Email</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 bg-white"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-[12px] font-medium text-slate-500 uppercase tracking-wide">
            Boat (optional)
          </span>
          <select
            value={boatType}
            onChange={(e) => setBoatType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 bg-white"
          >
            <option value="">Select</option>
            <option value="sail-monohull">Sailboat</option>
            <option value="catamaran">Catamaran</option>
            <option value="trawler">Trawler</option>
            <option value="motor-yacht">Motor yacht</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-slate-500 uppercase tracking-wide">
            Draft, ft (optional)
          </span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="20"
            inputMode="decimal"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g., 5.5"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 bg-white"
          />
        </label>
      </div>

      {error && <p className="text-[13px] text-red-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-sky-700 text-white text-sm font-medium rounded-lg py-2.5 active:bg-sky-800 disabled:opacity-50"
      >
        {submitting ? 'Sending...' : 'Keep me posted'}
      </button>
      <p className="text-xs text-slate-400">We never share your email.</p>
    </form>
  )
}
