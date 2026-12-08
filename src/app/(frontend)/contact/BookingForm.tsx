'use client'

import { useActionState } from 'react'
import { submitEnquiry, type FormState } from './actions'

export function BookingForm({ concerns, replyTime }: { concerns: string[]; replyTime?: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEnquiry, null)

  if (state?.ok) {
    return (
      <p className="form-msg" role="status">
        {state.message}
      </p>
    )
  }

  return (
    <form action={action} className="form">
      <div className="grid" style={{ ['--min' as string]: '240px', gap: 16 }}>
        <label>
          Full name
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label>
          WhatsApp number
          <input name="phone" type="tel" autoComplete="tel" required placeholder="+60" />
        </label>
        <label>
          Email (optional)
          <input name="email" type="email" autoComplete="email" />
        </label>
        <label>
          Main concern
          <select name="concern">
            {concerns.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Preferred day
          <select name="day">
            <option>Weekday</option>
            <option>Saturday</option>
            <option>Any day</option>
          </select>
        </label>
        <label>
          Preferred time
          <select name="time">
            <option>Morning</option>
            <option>Afternoon</option>
            <option>Evening</option>
          </select>
        </label>
      </div>
      <label>
        Anything you would like us to know?
        <textarea name="message" rows={4} />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <label className="consent">
        <input name="consent" type="checkbox" required />
        <span>
          I agree to be contacted about my enquiry and have read the <a href="/privacy">privacy notice</a>.
        </span>
      </label>
      {state && !state.ok && (
        <p className="form-msg error" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={pending}>
        {pending ? 'Sending…' : 'Request my appointment'}
      </button>
      {replyTime && <p className="small">We reply within {replyTime}.</p>}
    </form>
  )
}
