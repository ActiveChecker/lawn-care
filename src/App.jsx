import { useState } from 'react'
import NavBar from './components/NavBar'
import Dashboard from './components/Dashboard'
import TreatmentLog from './components/TreatmentLog'
import Schedule from './components/Schedule'
import Watering from './components/Watering'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const panels = {
    dashboard: <Dashboard onNavigate={setActiveTab} />,
    treatments: <TreatmentLog />,
    schedule: <Schedule onNavigate={setActiveTab} />,
    watering: <Watering />,
  }

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-gray-50">
      {/* Scrollable content area — accounts for bottom nav (~65px) */}
      <main className="flex-1 overflow-y-auto pb-20">
        {panels[activeTab]}
      </main>

      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  )
}
