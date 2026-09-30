import { useState } from 'react'
import api from '../../api/axios'
import { validateRubric } from '../../utils/rubric.js'

const newCriterion = () => ({ criterion_id: crypto.randomUUID(), criterion_name: '', description: '' })
const inputClass = 'w-full rounded-md border border-[#D5D3CC] bg-white px-3 py-2 text-sm text-[#245f48]'

export default function RubricEditor({ onSaved }) {
  const [name, setName] = useState('')
  const [criteria, setCriteria] = useState(() => [newCriterion()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const update = (id, field, value) => setCriteria((current) => current.map((c) =>
    c.criterion_id === id ? { ...c, [field]: value } : c,
  ))

  const save = async () => {
    const invalid = validateRubric(name, criteria)
    setError(invalid)
    setMessage('')
    if (invalid) return
    setSaving(true)
    try {
      const response = await api.post('/api/rubrics', { name, criteria })
      onSaved(response.data)
      setName('')
      setCriteria([newCriterion()])
      setMessage('Preset saved. Its criteria are selected for this new session.')
    } catch (err) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Could not save rubric. Check the fields and try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <details className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
      <summary className="cursor-pointer bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white marker:text-white">Create custom rubric</summary>
      <div className="p-5">
        <p className="my-3 text-sm text-[#245f48]/70">
          Scores use 1 to 5. Saved rubrics cannot be edited or deleted; create a new rubric for changes.
          Criteria created here are manual-only. Use the criterion library for supported advisory proxies.
        </p>
        <fieldset disabled={saving} className="space-y-3">
        <label className="block text-sm">Rubric name
          <input className={inputClass} maxLength={255} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {criteria.map((criterion, index) => (
          <div key={criterion.criterion_id} className="space-y-2 rounded-md border border-[#D5D3CC] p-3">
            <label className="block text-sm">Criterion {index + 1} name
              <input className={inputClass} maxLength={100} value={criterion.criterion_name}
                onChange={(e) => update(criterion.criterion_id, 'criterion_name', e.target.value)} />
            </label>
            <label className="block text-sm">Description
              <textarea className={inputClass} value={criterion.description}
                onChange={(e) => update(criterion.criterion_id, 'description', e.target.value)} />
            </label>
            <button type="button" className="text-sm text-red-700"
              onClick={() => setCriteria((current) => current.filter((c) => c.criterion_id !== criterion.criterion_id))}>
              Remove criterion {index + 1}
            </button>
          </div>
        ))}
        <button type="button" className="mr-3 text-sm font-semibold text-[#2E7D5E] hover:text-[#245f48]"
          onClick={() => setCriteria((current) => [...current, newCriterion()])}>+ Add criterion</button>
        <button type="button" onClick={save} className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]">
          {saving ? 'Saving...' : 'Save rubric'}
        </button>
        </fieldset>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-3 text-sm text-[#245f48]">{message}</p>}
      </div>
    </details>
  )
}
