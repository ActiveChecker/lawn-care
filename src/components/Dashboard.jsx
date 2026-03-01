import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { LAWN_CALENDAR, MONTHS, TREATMENT_TYPES, getStatusColor, getUrgencyBadge } from '../data/lawnCalendar'

export default function Dashboard({ onNavigate }) {
  const [recentTreatments, setRecentTreatments] = useState([])
  const [nextWatering, setNextWatering] = useState(null)
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const month = today.getMonth() + 1
  const monthName = MONTHS[month - 1]
  const calendarData = LAWN_CALENDAR[month]

  useEffect(() => {
    async function fetchData() {
      const [treatmentsRes, scheduleRes] = await Promise.all([
        supabase
          .from('treatments')
          .select('*')
          .order('date', { ascending: false })
          .limit(3),
        supabase
          .from('watering_schedule')
          .select('*')
          .eq('active', true)
          .order('day_of_week'),
      ])

      if (treatmentsRes.data) setRecentTreatments(treatmentsRes.data)

      if (scheduleRes.data && scheduleRes.data.length > 0) {
        const todayDow = today.getDay()
        const scheduledDays = scheduleRes.data.map(s => s.day_of_week)
        let nextDay = null
        for (let i = 0; i <= 7; i++) {
          const checkDay = (todayDow + i) % 7
          if (scheduledDays.includes(checkDay)) {
            nextDay = { ...scheduleRes.data.find(s => s.day_of_week === checkDay), daysUntil: i }
            break
          }
        }
        setNextWatering(nextDay)
      }

      setLoading(false)
    }
    fetchData()
  }, [])

  const highPriorityTasks = calendarData.tasks.filter(t => t.priority === 'high')

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lawn Tracker</h1>
          <p className="text-sm text-gray-500">Bermuda · Plano, TX</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-700">{monthName}</p>
          <p className="text-xs text-gray-400">
            {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Lawn Status Banner */}
      <div className="rounded-2xl bg-green-700 text-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusColor(calendarData.status)}`}>
                {calendarData.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyBadge(calendarData.urgency)}`}>
                {calendarData.urgency === 'high' ? '⚠️ Action Needed' : calendarData.urgency === 'medium' ? '📋 Some Tasks' : '✓ Low Activity'}
              </span>
            </div>
            <p className="text-sm mt-2 text-green-100">{calendarData.summary}</p>
          </div>
        </div>
      </div>

      {/* This Month's Key Tasks */}
      {highPriorityTasks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Priority This Month</h2>
            <button onClick={() => onNavigate('schedule')} className="text-xs text-green-600 font-medium">
              See all →
            </button>
          </div>
          <ul className="divide-y divide-gray-50">
            {highPriorityTasks.map((task, i) => {
              const typeInfo = TREATMENT_TYPES[task.type]
              return (
                <li key={i} className="px-4 py-3 flex items-start gap-3">
                  <span className="text-lg leading-none mt-0.5">{typeInfo.icon}</span>
                  <span className="text-sm text-gray-700 leading-snug">{task.text}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Tip of the Month */}
      <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
        <p className="text-xs font-semibold text-amber-700 mb-1 uppercase tracking-wide">Pro Tip — {monthName}</p>
        <p className="text-sm text-amber-900 leading-relaxed">{calendarData.tips}</p>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Next Watering */}
        <button
          onClick={() => onNavigate('watering')}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-left active:bg-gray-50"
        >
          <p className="text-xs text-gray-500 font-medium mb-1">Next Watering</p>
          {loading ? (
            <div className="h-5 bg-gray-100 rounded animate-pulse" />
          ) : nextWatering ? (
            <>
              <p className="font-semibold text-gray-800 text-sm">
                {nextWatering.daysUntil === 0 ? 'Today' : nextWatering.daysUntil === 1 ? 'Tomorrow' : `In ${nextWatering.daysUntil} days`}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{nextWatering.duration_minutes} min</p>
            </>
          ) : (
            <p className="text-sm text-gray-400">Not scheduled</p>
          )}
        </button>

        {/* Recent Treatment */}
        <button
          onClick={() => onNavigate('treatments')}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-left active:bg-gray-50"
        >
          <p className="text-xs text-gray-500 font-medium mb-1">Last Treatment</p>
          {loading ? (
            <div className="h-5 bg-gray-100 rounded animate-pulse" />
          ) : recentTreatments.length > 0 ? (
            <>
              <p className="font-semibold text-gray-800 text-sm capitalize">
                {TREATMENT_TYPES[recentTreatments[0].type]?.icon} {recentTreatments[0].type.replace('-', ' ')}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(recentTreatments[0].date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-400">No logs yet</p>
          )}
        </button>
      </div>

      {/* Recent Treatments List */}
      {recentTreatments.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Recent Treatments</h2>
            <button onClick={() => onNavigate('treatments')} className="text-xs text-green-600 font-medium">
              See all →
            </button>
          </div>
          <ul className="divide-y divide-gray-50">
            {recentTreatments.map((t) => {
              const typeInfo = TREATMENT_TYPES[t.type]
              return (
                <li key={t.id} className="px-4 py-3 flex items-center gap-3">
                  <span className="text-lg">{typeInfo?.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{t.product}</p>
                    <p className="text-xs text-gray-400">{typeInfo?.label}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">
                    {new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Bottom padding for nav */}
      <div className="h-4" />
    </div>
  )
}
