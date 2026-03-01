import { useState } from 'react'
import {
  LAWN_CALENDAR, MONTHS, TREATMENT_TYPES,
  getStatusColor, getUrgencyBadge
} from '../data/lawnCalendar'

export default function Schedule({ onNavigate }) {
  const currentMonth = new Date().getMonth() + 1
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)

  const calendarData = LAWN_CALENDAR[selectedMonth]
  const monthName = MONTHS[selectedMonth - 1]

  const priorityOrder = { high: 0, medium: 1, low: 2 }
  const sortedTasks = [...calendarData.tasks].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  )

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 bg-white border-b border-gray-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-900 mb-3">Schedule</h1>

        {/* Month Picker */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {MONTHS.map((name, i) => {
            const mon = i + 1
            const isCurrent = mon === currentMonth
            const isSelected = mon === selectedMonth
            return (
              <button
                key={mon}
                onClick={() => setSelectedMonth(mon)}
                className={`shrink-0 flex flex-col items-center px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-green-600 text-white border-green-600'
                    : isCurrent
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-white text-gray-600 border-gray-200'
                }`}
              >
                <span>{name.slice(0, 3)}</span>
                {isCurrent && (
                  <span className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-green-500'}`} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4">
        {/* Month Summary */}
        <div className="bg-green-700 text-white rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-lg font-bold">{monthName}</h2>
            {selectedMonth === currentMonth && (
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium">This Month</span>
            )}
          </div>
          <div className="flex gap-2 mb-3">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusColor(calendarData.status)}`}>
              {calendarData.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyBadge(calendarData.urgency)}`}>
              {calendarData.urgency.charAt(0).toUpperCase() + calendarData.urgency.slice(1)} Activity
            </span>
          </div>
          <p className="text-sm text-green-100">{calendarData.summary}</p>
        </div>

        {/* Tasks List */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Recommended Tasks</h3>
          </div>
          <ul className="divide-y divide-gray-50">
            {sortedTasks.map((task, i) => {
              const typeInfo = TREATMENT_TYPES[task.type]
              return (
                <li key={i} className="px-4 py-3.5 flex items-start gap-3">
                  <span className="text-xl leading-none mt-0.5 shrink-0">{typeInfo.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 leading-snug">{task.text}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeInfo.color}`}>
                        {typeInfo.label}
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Pro Tip */}
        <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
          <p className="text-xs font-semibold text-amber-700 mb-1 uppercase tracking-wide">Pro Tip</p>
          <p className="text-sm text-amber-900 leading-relaxed">{calendarData.tips}</p>
        </div>

        {/* Year Overview */}
        <YearOverview currentMonth={currentMonth} onSelect={setSelectedMonth} selectedMonth={selectedMonth} />
      </div>
    </div>
  )
}

function PriorityBadge({ priority }) {
  const styles = {
    high: 'bg-red-50 text-red-600',
    medium: 'bg-yellow-50 text-yellow-600',
    low: 'bg-gray-50 text-gray-500',
  }
  const labels = { high: 'High Priority', medium: 'Medium', low: 'Low' }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${styles[priority]}`}>
      {labels[priority]}
    </span>
  )
}

function YearOverview({ currentMonth, onSelect, selectedMonth }) {
  const statusEmoji = {
    dormant: '❄️',
    'dormant-prep': '🍂',
    waking: '🌤️',
    growing: '🌿',
    peak: '☀️',
    slowing: '🍃',
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">Full Year Overview</h3>
      </div>
      <div className="grid grid-cols-3 divide-x divide-y divide-gray-50">
        {MONTHS.map((name, i) => {
          const mon = i + 1
          const data = LAWN_CALENDAR[mon]
          const isCurrent = mon === currentMonth
          const isSelected = mon === selectedMonth
          return (
            <button
              key={mon}
              onClick={() => onSelect(mon)}
              className={`p-3 text-left transition-colors ${
                isSelected ? 'bg-green-50' : isCurrent ? 'bg-green-50/50' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold ${isSelected ? 'text-green-700' : isCurrent ? 'text-green-600' : 'text-gray-600'}`}>
                  {name.slice(0, 3)}
                </span>
                <span className="text-sm">{statusEmoji[data.status]}</span>
              </div>
              <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${
                data.urgency === 'high' ? 'bg-red-50 text-red-600' :
                data.urgency === 'medium' ? 'bg-yellow-50 text-yellow-600' :
                'bg-gray-50 text-gray-400'
              }`}>
                {data.urgency}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
