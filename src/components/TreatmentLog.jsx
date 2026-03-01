import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { TREATMENT_TYPES } from '../data/lawnCalendar'

const EMPTY_FORM = {
  type: 'fertilizer',
  product: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
}

export default function TreatmentLog() {
  const [treatments, setTreatments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    fetchTreatments()
  }, [])

  async function fetchTreatments() {
    setLoading(true)
    const { data } = await supabase
      .from('treatments')
      .select('*')
      .order('date', { ascending: false })
    setTreatments(data || [])
    setLoading(false)
  }

  async function handleSave() {
    if (!form.product.trim()) return
    setSaving(true)
    const { error } = await supabase.from('treatments').insert([{
      type: form.type,
      product: form.product.trim(),
      date: form.date,
      notes: form.notes.trim() || null,
    }])
    if (!error) {
      setForm(EMPTY_FORM)
      setShowForm(false)
      await fetchTreatments()
    }
    setSaving(false)
  }

  async function handleDelete(id) {
    const { error } = await supabase.from('treatments').delete().eq('id', id)
    if (!error) {
      setTreatments(prev => prev.filter(t => t.id !== id))
    }
    setDeleteId(null)
  }

  const filtered = filterType === 'all'
    ? treatments
    : treatments.filter(t => t.type === filterType)

  // Group by year-month
  const grouped = filtered.reduce((acc, t) => {
    const key = t.date.slice(0, 7)
    if (!acc[key]) acc[key] = []
    acc[key].push(t)
    return acc
  }, {})

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-gray-900">Treatments</h1>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded-xl active:bg-green-700"
          >
            + Log
          </button>
        </div>
        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[['all', 'All'], ...Object.entries(TREATMENT_TYPES).map(([k, v]) => [k, v.label])].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterType(val)}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                filterType === val
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {val !== 'all' && TREATMENT_TYPES[val]?.icon + ' '}{label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 h-20 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-5xl mb-4">🌱</span>
            <p className="text-gray-500 font-medium">No treatments logged yet</p>
            <p className="text-sm text-gray-400 mt-1">Tap "+ Log" to add your first treatment</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped)
              .sort((a, b) => b[0].localeCompare(a[0]))
              .map(([monthKey, items]) => {
                const [year, mon] = monthKey.split('-')
                const label = new Date(Number(year), Number(mon) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                return (
                  <div key={monthKey}>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 px-1">{label}</p>
                    <div className="space-y-2">
                      {items.map(t => (
                        <TreatmentCard
                          key={t.id}
                          treatment={t}
                          onDelete={() => setDeleteId(t.id)}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
          </div>
        )}
      </div>

      {/* Add Treatment Sheet */}
      {showForm && (
        <BottomSheet onClose={() => { setShowForm(false); setForm(EMPTY_FORM) }}>
          <div className="px-4 py-2">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Log Treatment</h2>

            <div className="space-y-4">
              {/* Type */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {Object.entries(TREATMENT_TYPES).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setForm(f => ({ ...f, type: key }))}
                      className={`py-2 px-1 rounded-xl text-center border text-xs font-medium transition-colors ${
                        form.type === key
                          ? 'bg-green-600 text-white border-green-600'
                          : 'bg-white text-gray-600 border-gray-200'
                      }`}
                    >
                      <div className="text-lg mb-0.5">{val.icon}</div>
                      {val.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Product Name *</label>
                <input
                  type="text"
                  value={form.product}
                  onChange={e => setForm(f => ({ ...f, product: e.target.value }))}
                  placeholder="e.g. Scotts Turf Builder"
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Application rate, coverage area, etc."
                  rows={2}
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 resize-none"
                />
              </div>

              <button
                onClick={handleSave}
                disabled={saving || !form.product.trim()}
                className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl disabled:opacity-50 active:bg-green-700"
              >
                {saving ? 'Saving...' : 'Save Treatment'}
              </button>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-6">
            <p className="font-semibold text-gray-900 mb-1">Delete this treatment?</p>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-3 rounded-xl border border-gray-200 font-semibold text-gray-700 active:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold active:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TreatmentCard({ treatment: t, onDelete }) {
  const typeInfo = TREATMENT_TYPES[t.type]
  const dateStr = new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  })

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-start gap-3">
      <span className="text-2xl leading-none mt-0.5">{typeInfo?.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 text-sm leading-tight truncate">{t.product}</p>
            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${typeInfo?.color}`}>
              {typeInfo?.label}
            </span>
          </div>
          <span className="text-xs text-gray-400 shrink-0">{dateStr}</span>
        </div>
        {t.notes && (
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">{t.notes}</p>
        )}
      </div>
      <button
        onClick={onDelete}
        className="text-gray-300 active:text-red-400 p-1 -mr-1"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          <path d="M10 11v6M14 11v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>
  )
}

function BottomSheet({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end" onClick={onClose}>
      <div
        className="bg-white w-full rounded-t-3xl max-h-[90vh] overflow-y-auto pb-8"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>
        {children}
      </div>
    </div>
  )
}
