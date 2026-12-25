import { useState } from 'react'
import { setTodaysSpecial, clearSpecial } from '../services/vendors.js'
import { useCountdown, formatLeft } from '../hooks/useCountdown.js'
import { describeLeft } from '../features.js'

// Personal feature (Week 7): the vendor sets today's special and its end time.
// Students cannot write these fields; the menu rule in firestore.rules stops them.
function SpecialControl({ vendorId, item, menu }) {
  const [time, setTime] = useState('21:00')
  const [error, setError] = useState('')
  const left = useCountdown(item.special ? item.specialEndsAt : null)

  async function handleSet() {
    setError('')
    try { await setTodaysSpecial(vendorId, menu, item.id, time) }
    catch (err) { setError(err.message) }
  }

  async function handleClear() {
    setError('')
    try { await clearSpecial(vendorId, item.id) }
    catch (err) { setError(err.message) }
  }

  if (item.special && item.specialEndsAt) {
    return (
      <div className="special-set">
        <span className="tag">{left === 0 ? 'Special ended' : `Special · ends in ${formatLeft(left)}`}</span>
        <button type="button" className="link danger" onClick={handleClear}>Clear special</button>
        {error && <span className="field-error" role="alert">{error}</span>}
      </div>
    )
  }

  return (
    <div className="special-set">
      <label htmlFor={`end-${item.id}`} className="muted">Special until</label>
      <input id={`end-${item.id}`} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      <button type="button" className="btn btn-small" onClick={handleSet}>Make today's special</button>
      {error && <span className="field-error" role="alert">{error}</span>}
    </div>
  )
}

export default SpecialControl