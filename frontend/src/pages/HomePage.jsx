import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Star, Clock, IndianRupee, Search, ChevronRight,
         Cpu, Calendar, GitMerge, Brain, Zap, Plus, X, SlidersHorizontal } from 'lucide-react'
import { useApp } from '../context/AppContext'

const CATEGORY_COLORS = {
  historical:    'bg-amber-100 text-amber-700',
  nature:        'bg-green-100 text-green-700',
  religious:     'bg-purple-100 text-purple-700',
  museum:        'bg-blue-100 text-blue-700',
  entertainment: 'bg-pink-100 text-pink-700',
  cultural:      'bg-teal-100 text-teal-700',
  shopping:      'bg-rose-100 text-rose-700',
  modern:        'bg-gray-100 text-gray-600',
}

export default function HomePage() {
  const { attractions, startId, setStartId, goalIds, toggleGoal,
          addCustomPlace, removeCustomPlace, mapPickActive, startMapPick, cancelMapPick, setStatus } = useApp()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customLat, setCustomLat] = useState('')
  const [customLng, setCustomLng] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const navigate = useNavigate()

  function submitCustom(e) {
    e.preventDefault()
    const name = customName.trim()
    if (!name) { setStatus('Enter a name for the custom place'); return }
    const lat = parseFloat(customLat)
    const lng = parseFloat(customLng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) { setStatus('Enter valid latitude & longitude, or pick on the map'); return }
    addCustomPlace({ name, lat, lng })
    setCustomName(''); setCustomLat(''); setCustomLng('')
    setShowAdd(false); cancelMapPick()
    setSearch(name)
    setStatus(`Added "${name}" — set as Start or Goal below`)
  }

  function onMapPickClick() {
    startMapPick(({ lat, lng }) => {
      setCustomLat(lat.toFixed(5))
      setCustomLng(lng.toFixed(5))
      setShowAdd(true)
      setStatus('Location set — enter a name and save')
    })
  }

  const categories = useMemo(() => ['all', ...new Set(attractions.map(a => a.category))], [attractions])
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return attractions.filter(a =>
      (catFilter === 'all' || a.category === catFilter) &&
      (!q || a.name.toLowerCase().includes(q))
    )
  }, [attractions, search, catFilter])

  const startAttr = useMemo(() => attractions.find(a => a.id === startId), [attractions, startId])
  const goalNames = useMemo(() => goalIds.map(id => attractions.find(a => a.id === id)?.name).filter(Boolean), [goalIds, attractions])

  return (
    <div className="flex flex-col flex-1 h-full">
      <div className="shrink-0 bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex flex-col gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Hyderabad Tourist Route Optimizer</h1>
            <p className="text-gray-500 mt-1 text-xs md:text-sm max-w-xl">
              AI-powered itinerary planning using Search, CSP, Decision Theory, and Probabilistic Reasoning.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 bg-gray-50 rounded-xl border border-gray-200 p-3 flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs md:text-sm">
                <span className="font-medium text-gray-500">Start:</span>
                <span className="font-semibold text-gray-900 truncate">{startAttr?.name || 'Not selected'}</span>
              </div>
              <div className="flex justify-between items-start text-xs md:text-sm">
                <span className="font-medium text-gray-500">Goals ({goalIds.length}):</span>
                <span className="font-semibold text-gray-900 text-right leading-tight">
                  {goalNames.length > 0 ? goalNames.join(', ') : 'None selected'}
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate('/co6')}
              disabled={goalIds.length === 0}
              className="btn-primary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed touch-target"
            >
              <Zap size={15} /> Run Full Pipeline
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 min-h-0">
        <div className="shrink-0 bg-white border-b border-gray-100 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Select Attractions</p>
            <button
              onClick={() => setShowFilters(v => !v)}
              className="p-2 text-gray-500 rounded-lg hover:bg-gray-100 min-w-[36px] min-h-[36px] flex items-center justify-center md:hidden"
              aria-label="Toggle filters"
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              aria-label="Search attractions"
              className="inp pl-9 text-sm"
              placeholder="Search attractions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className={`flex flex-wrap gap-1 mt-2 ${showFilters ? '' : 'hidden md:flex'}`}>
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`pill-tab ${catFilter === c ? 'pill-active' : 'pill-inactive'}`}
              >
                {c === 'all' ? 'All' : c}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(v => !v)}
            className="w-full flex items-center justify-center gap-1 text-xs font-medium text-primary-600 hover:bg-primary-50 py-2 rounded-lg mt-2"
          >
            <Plus size={14} />
            {showAdd ? 'Hide custom place' : 'Add custom place'}
          </button>

          {showAdd && (
            <form onSubmit={submitCustom} className="space-y-2 bg-gray-50 rounded-lg p-3 border border-gray-100 mt-2">
              <input
                aria-label="Place name"
                className="inp text-xs w-full"
                placeholder="Place name"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  aria-label="Latitude"
                  className="inp text-xs"
                  placeholder="Latitude"
                  value={customLat}
                  onChange={e => setCustomLat(e.target.value)}
                />
                <input
                  aria-label="Longitude"
                  className="inp text-xs"
                  placeholder="Longitude"
                  value={customLng}
                  onChange={e => setCustomLng(e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={onMapPickClick}
                className={`w-full text-xs py-2 rounded-md border flex items-center justify-center gap-1 min-h-[44px]
                  ${mapPickActive ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:bg-white'}`}
              >
                <MapPin size={12} />
                {mapPickActive ? 'Click the map…' : 'Pick on map'}
              </button>
              {mapPickActive && (
                <button type="button" onClick={cancelMapPick} className="w-full text-[10px] text-gray-500 min-h-[36px]">
                  Cancel map pick
                </button>
              )}
              <button type="submit" className="btn-primary w-full text-xs py-2 min-h-[44px]">
                Save place
              </button>
            </form>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 md:p-4">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No attractions match your search
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map(a => {
                const isStart = a.id === startId
                const isGoal = goalIds.includes(a.id)
                const catCls = CATEGORY_COLORS[a.category] || 'bg-gray-100 text-gray-600'

                return (
                  <div
                    key={a.id}
                    className={`card p-3 md:p-4 transition-all hover:shadow-md
                      ${isStart ? 'ring-2 ring-orange-400' : ''}
                      ${isGoal && !isStart ? 'ring-2 ring-indigo-400' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{a.name}</p>
                        <span className={`badge mt-1.5 ${catCls}`}>{a.isCustom ? 'custom' : a.category}</span>
                      </div>
                      {!a.isCustom && (
                        <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                          <Star size={13} fill="currentColor" />
                          <span className="text-xs font-semibold text-gray-700">{a.rating}</span>
                        </div>
                      )}
                      {a.isCustom && (
                        <button
                          onClick={() => removeCustomPlace(a.id)}
                          className="p-2 text-gray-400 hover:text-red-500 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg touch-target"
                          aria-label="Remove custom place"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    <p className="text-xs md:text-sm text-gray-500 mt-2 leading-relaxed line-clamp-2">{a.description}</p>

                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs md:text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <IndianRupee size={13} />
                        {a.entry_cost > 0 ? a.entry_cost : 'Free'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {a.duration_min} min
                      </span>
                      <span className="text-gray-400">
                        {String(a.opening_time).padStart(2, '0')}:00–{String(a.closing_time).padStart(2, '0')}:00
                      </span>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => setStartId(a.id)}
                        className={`flex-1 text-xs md:text-sm py-3 rounded-lg font-medium transition-colors min-h-[48px] touch-target
                          ${isStart ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'}`}
                      >
                        {isStart ? 'Start' : 'Set Start'}
                      </button>
                      <button
                        onClick={() => toggleGoal(a.id)}
                        disabled={isStart}
                        className={`flex-1 text-xs md:text-sm py-3 rounded-lg font-medium transition-colors min-h-[48px] touch-target
                          ${isGoal && !isStart ? 'bg-indigo-500 text-white' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}
                          disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {isGoal && !isStart ? 'Goal' : '+ Goal'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}