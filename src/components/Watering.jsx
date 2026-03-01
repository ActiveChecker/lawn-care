import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { DAYS_OF_WEEK, DAYS_FULL } from '../data/lawnCalendar'

export default function Watering() {
  const [schedule, setSchedule] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('schedule')
  const [showLogForm, setShowLogForm] = useState(false)
  const [logForm, setLogForm] = useState({
    date: new Date().toISOString().split('T')[0],
    duration_minutes: 30,
    zones: '',
    notes: '',
  })
  const [saving, setSaving] = useState(false)
  const [editDay, setEditDay] = useState(null)
  const [editDuration, setEditDuration] = useState(30)

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    setLoading(true)
    const [scheduleRes, logsRes] = await Promise.all([
      supabase.from('watering_schedule').select('*').order('day_of_week'),
      supabase.from('watering_logs').select('*').order('date', { ascending: false }).limit(20),
    ])
    setSchedule(scheduleRes.data || [])
    setLogs(logsRes.data || [])
    setLoading(false)
  }

  async function toggleDay(dayIndex) {
    const existing = schedule.find(s => s.day_of_week === dayIndex)
    if (existing) {
      const { data } = await supabase
        .from('watering_schedule')
        .update({ active: !existing.active })
        .eq('id', existing.id)
        .select()
        .single()
      if (data) setSchedule(prev => prev.map(s => s.id === data.id ? data : s))
    } else {
      const { data } = await supabase
        .from('watering_schedule')
        .insert([{ day_of_week: dayIndex, duration_minutes: 30, active: true }])
        .select()
        .single()
      if (data) setSchedule(prev => [...prev, data].sort((a, b) => a.day_of_week - b.day_of_week))
    }
  }

  async function saveDuration() {
    const existing = schedule.find(s => s.day_of_week === editDay)
    if (!existing) return
    const { data } = await supabase
      .from('watering_schedule')
      .update({ duration_minutes: editDuration })
      .eq('id', existing.id)
      .select()
      .single()
    if (data) setSchedule(prev => prev.map(s => s.id === data.id ? data : s))
    setEditDay(null)
  }

  async function logWatering() {
    setSaving(true)
    const { error } = await supabase.from('watering_logs').insert([{
      date: logForm.date,
      duration_minutes: Number(logForm.duration_minutes),
      zones: logForm.zones.trim() || null,
      notes: logForm.notes.trim() || null,
    }])
    if (!error) {
      setShowLogForm(false)
      setLogForm({ date: new Date().toISOString().split('T')[0], duration_minutes: 30, zones: '', notes: '' })
      const { data } = await supabase
        .from('watering_logs')
        .select('*')
        .order('date', { ascending: false })
        .limit(20)
      setLogs(data || [])
    }
    setSaving(false)
  }

  async function deleteLog(id) {
    await supabase.from('watering_logs').delete().eq('id', id)
    setLogs(prev => prev.filter(l => l.id !== id))
  }

  const activeScheduleDays = schedule.filter(s => s.active).map(s => s.day_of_week)
  const totalWeeklyMinutes = schedule.filter(s => s.active).reduce((sum, s) => sum + s.duration_minutes, 0)

  const today = new Date()
  const todayDow = today.getDay()
  const nextScheduled = (() => {
    for (let i = 0; i <= 7; i++) {
      const dow = (todayDow + i) % 7
      const s = schedule.find(s => s.day_of_week === dow && s.active)
      if (s) return { ...s, daysUntil: i }
    }
    return null
  })()

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-0 bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-gray-900">Watering</h1>
          {activeTab === 'logs' && (
            <button
              onClick={() => setShowLogForm(true)}
              className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-xl active:bg-blue-700"
            >
              + Log
            </button>
          )}
        </div>
        {/* Tabs */}
        <div className="flex">
          {[['schedule', 'Schedule'], ['logs', 'History']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-100 h-24 animate-pulse" />)}
          </div>
        ) : activeTab === 'schedule' ? (
          <>
            {/* Next Watering */}
            <div className="bg-blue-600 text-white rounded-2xl p-4">
              <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide mb-1">Next Scheduled</p>
              {nextScheduled ? (
                <>
                  <p className="text-2xl font-bold">
                    {nextScheduled.daysUntil === 0 ? 'Today' : nextScheduled.daysUntil === 1 ? 'Tomorrow' : DAYS_FULL[nextScheduled.day_of_week]}
                  </p>
                  <p className="text-sm text-blue-200 mt-0.5">{nextScheduled.duration_minutes} minutes</p>
                </>
              ) : (
                <p className="text-lg font-semibold">No days scheduled yet</p>
              )}
              {totalWeeklyMinutes > 0 && (
                <p className="text-xs text-blue-200 mt-2">
                  {activeScheduleDays.length} day{activeScheduleDays.length !== 1 ? 's' : ''}/week · {totalWeeklyMinutes} min/week total
                </p>
              )}
            </div>

            {/* Bermuda watering tip */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Bermuda Watering Guide</p>
              <ul className="text-sm text-blue-900 space-y-1">
                <li>• <span className="font-medium">Growing season:</span> 1–1.5" per week, deep and infrequent</li>
                <li>• <span className="font-medium">Peak summer (Jun–Aug):</span> 1.5–2" per week</li>
                <li>• <span className="font-medium">Dormant (Nov–Feb):</span> water only if very dry</li>
                <li>• Always water early morning — never evening</li>
              </ul>
            </div>

            {/* Weekly Schedule */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800">Weekly Schedule</h3>
                <p className="text-xs text-gray-400 mt-0.5">Tap a day to enable/disable. Tap duration to edit.</p>
              </div>
              <ul className="divide-y divide-gray-50">
                {DAYS_OF_WEEK.map((day, dow) => {
                  const entry = schedule.find(s => s.day_of_week === dow)
                  const isActive = entry?.active ?? false
                  return (
                    <li key={dow} className="flex items-center px-4 py-3 gap-3">
                      <button
                        onClick={() => toggleDay(dow)}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-colors ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {day}
                      </button>
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${isActive ? 'text-gray-800' : 'text-gray-400'}`}>
                          {DAYS_FULL[dow]}
                        </p>
                        {isActive && entry && (
                          <p className="text-xs text-gray-400">{entry.duration_minutes} minutes</p>
                        )}
                      </div>
                      {isActive && entry && (
                        <button
                          onClick={() => { setEditDay(dow); setEditDuration(entry.duration_minutes) }}
                          className="text-xs text-blue-600 font-medium px-3 py-1.5 bg-blue-50 rounded-lg active:bg-blue-100"
                        >
                          Edit
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        ) : (
          /* History Tab */
          <>
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <span className="text-5xl mb-4">💧</span>
                <p className="text-gray-500 font-medium">No watering logs yet</p>
                <p className="text-sm text-gray-400 mt-1">Tap "+ Log" to record a watering session</p>
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map(log => (
                  <div key={log.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                      <span className="text-lg">💧</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm">{log.duration_minutes} minutes</p>
                      {log.zones && <p className="text-xs text-gray-500 truncate">{log.zones}</p>}
                      {log.notes && <p className="text-xs text-gray-400 truncate">{log.notes}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-500">
                        {new Date(log.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <button
                        onClick={() => deleteLog(log.id)}
                        className="text-gray-300 active:text-red-400 text-xs mt-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Duration Sheet */}
      {editDay !== null && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-8">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-1 bg-gray-200 rounded-full" />
            </div>
            <h3 className="font-bold text-gray-900 mb-4">{DAYS_FULL[editDay]} — Duration</h3>
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={() => setEditDuration(d => Math.max(5, d - 5))}
                className="w-12 h-12 rounded-2xl bg-gray-100 text-xl font-bold active:bg-gray-200"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <span className="text-4xl font-bold text-gray-900">{editDuration}</span>
                <span className="text-lg text-gray-500 ml-1">min</span>
              </div>
              <button
                onClick={() => setEditDuration(d => Math.min(120, d + 5))}
                className="w-12 h-12 rounded-2xl bg-gray-100 text-xl font-bold active:bg-gray-200"
              >
                +
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setEditDay(null)}
                className="flex-1 py-3 rounded-xl border border-gray-200 font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={saveDuration}
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Watering Sheet */}
      {showLogForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end" onClick={() => setShowLogForm(false)}>
          <div
            className="bg-white w-full rounded-t-3xl p-6 pb-8"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <div className="w-10 h-1 bg-gray-200 rounded-full" />
            </div>
            <h3 className="font-bold text-gray-900 mb-4">Log Watering Session</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</label>
                <input
                  type="date"
                  value={logForm.date}
                  onChange={e => setLogForm(f => ({ ...f, date: e.target.value }))}
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Duration (minutes)</label>
                <div className="flex items-center gap-4 mt-2">
                  <button
                    onClick={() => setLogForm(f => ({ ...f, duration_minutes: Math.max(5, f.duration_minutes - 5) }))}
                    className="w-10 h-10 rounded-xl bg-gray-100 text-xl font-bold active:bg-gray-200"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-2xl font-bold text-gray-900">{logForm.duration_minutes}</span>
                  <button
                    onClick={() => setLogForm(f => ({ ...f, duration_minutes: Math.min(120, f.duration_minutes + 5) }))}
                    className="w-10 h-10 rounded-xl bg-gray-100 text-xl font-bold active:bg-gray-200"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Zones (optional)</label>
                <input
                  type="text"
                  value={logForm.zones}
                  onChange={e => setLogForm(f => ({ ...f, zones: e.target.value }))}
                  placeholder="e.g. Front yard zones 1-3"
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Notes (optional)</label>
                <input
                  type="text"
                  value={logForm.notes}
                  onChange={e => setLogForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Any observations..."
                  className="mt-1.5 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={logWatering}
                disabled={saving}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Watering Log'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
