import { useEffect, useState } from 'react'
import api from '../../api/axios'
import RubricEditor from './RubricEditor'
import { validateRubric, supportsSuggestions, strategyLabels } from '../../utils/rubric'
import { categories, criterionKey, conflictsWithSelection, toggleCriterion, moveCriterion } from './criterionSelection'

const inputClass =
  'mt-1 w-full rounded-md border border-[#D5D3CC] bg-white px-3 py-2 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20'

export default function CriteriaPicker({ selected, onChange }) {
  const [library, setLibrary] = useState([])
  const [presets, setPresets] = useState([])
  const [presetCriteria, setPresetCriteria] = useState([])
  const [selectedPresetId, setSelectedPresetId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState({ criterion_name: '', description: '', category: 'Custom' })
  useEffect(() => {
    let active = true
    Promise.all([api.get('/api/rubrics/criteria/library'), api.get('/api/rubrics')])
      .then(([criteria, rubrics]) => {
        if (active) { setLibrary(criteria.data); setPresets(rubrics.data.rubrics) }
      }).catch(() => { if (active) setError('Could not load assessment criteria. Refresh to try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const applyPreset = (preset) => {
    if (!preset) return
    const criteria = preset.criteria.map((c) => ({ ...c, rubric_id: preset.rubric_id }))
    setSelectedPresetId(String(preset.rubric_id))
    setPresetCriteria(criteria)
    onChange(criteria)
    setError('')
  }
  const saveCustom = async () => {
    const invalid = validateRubric('Criterion', [draft])
    if (invalid) { setError(invalid); return }
    setSaving(true); setError('')
    try {
      const { data } = await api.post('/api/rubrics/criteria/library', draft)
      setLibrary((current) => [...current, data])
      setDraft({ criterion_name: '', description: '', category: 'Custom' })
    } catch (err) {
      setError(typeof err.response?.data?.detail === 'string' ? err.response.data.detail : 'Could not save criterion. Check the fields.')
    } finally { setSaving(false) }
  }
  const available = [...library, ...presetCriteria.filter((c) => !library.some((item) => criterionKey(item) === criterionKey(c)))]
  return <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white" aria-label="Assessment criteria">
    <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
      Assessment Criteria
    </h2>
    <div className="space-y-5 p-6">
    <label className="block text-sm">Start from a saved preset (optional)
      <select className={inputClass} value={selectedPresetId} disabled={loading} onChange={(e) => applyPreset(presets.find((p) => String(p.rubric_id) === e.target.value))}>
        <option value="">Choose a preset to replace the selection</option>
        {presets.map((p) => <option key={p.rubric_id} value={p.rubric_id}>{p.name}</option>)}
      </select>
    </label>
    <p
      role="status"
      className={[
        'font-semibold',
        selected.length === 0 ? 'text-amber-600' : 'text-[#245f48]',
      ].join(' ')}
    >
      Selected criteria: {selected.length}
    </p>
    {loading && <p role="status">Loading criteria...</p>}
    <div role="region" aria-label="Browse assessment criteria" tabIndex={0}
      className="max-h-[28rem] space-y-3 overflow-y-auto overscroll-contain rounded border border-[#D5D3CC] p-2 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-[#2E7D5E] lg:max-h-[34rem]">
    {categories.map((category) => <fieldset key={category} className="min-w-0 space-y-2 rounded border border-[#D5D3CC] p-3">
      <legend className="px-1 text-sm font-semibold">{category}</legend>
      {available.filter((c) => (c.category ?? 'Custom') === category).map((c) => <label key={criterionKey(c)} className="block rounded bg-[#F0EFEA] p-3 text-sm">
        <input type="checkbox" aria-label={`Select ${c.criterion_name}${c.rubric_id ? ' from preset' : ''}`} className="mr-2"
          checked={selected.some((item) => criterionKey(item) === criterionKey(c))}
          disabled={conflictsWithSelection(selected, c)} onChange={() => onChange(toggleCriterion(selected, c))} />
        <span className="font-semibold">{c.criterion_name}</span>
        {c.rubric_id && <span className="ml-2 text-xs">From saved preset</span>}
        {conflictsWithSelection(selected, c) && <span className="block text-xs">A criterion with this name or ID is already selected.</span>}
        {c.description && <span className="mt-1 block">{c.description}</span>}
        <span className="mt-1 block text-xs">{supportsSuggestions(c) ? `Advisory proxy: ${strategyLabels[c.scoring_strategy]}` : 'Manual scoring only'}</span>
      </label>)}
    </fieldset>)}
    </div>
    <p className="text-xs">Selection order is scoring and report order. Criteria are fixed when the session is created.</p>
    <ol aria-label="Selected criterion order" className="space-y-2">
      {selected.map((c, index) => <li key={criterionKey(c)} className="flex flex-wrap items-center gap-2 text-sm">
        <span>{index + 1}. {c.criterion_name}</span>
        <button type="button" disabled={index === 0} aria-label={`Move ${c.criterion_name} up`} onClick={() => onChange(moveCriterion(selected, index, -1))}>↑</button>
        <button type="button" disabled={index === selected.length - 1} aria-label={`Move ${c.criterion_name} down`} onClick={() => onChange(moveCriterion(selected, index, 1))}>↓</button>
        <button type="button" aria-label={`Remove ${c.criterion_name}`} onClick={() => onChange(toggleCriterion(selected, c))}>Remove</button>
      </li>)}
    </ol>
    <details className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
      <summary className="cursor-pointer bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white marker:text-white">Create custom criterion</summary>
      <div className="p-5">
        <p className="my-2 text-xs text-[#245f48]/70">Saved for reuse by your administrator account. Custom criteria are manual-only and cannot be edited or deleted.</p>
        <fieldset disabled={saving} className="space-y-2">
          <label className="block">Criterion name<input className={inputClass} maxLength={100} value={draft.criterion_name} onChange={(e) => setDraft({ ...draft, criterion_name: e.target.value })} /></label>
          <label className="block">Criterion description<textarea className={inputClass} maxLength={2000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
          <label className="block">Criterion category<select aria-label="Criterion category" className={inputClass} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <button type="button" onClick={saveCustom} className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]">{saving ? 'Saving...' : 'Save criterion'}</button>
        </fieldset>
      </div>
    </details>
    <RubricEditor onSaved={(preset) => { setPresets((current) => [...current, preset]); applyPreset(preset) }} />
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  </section>
}
