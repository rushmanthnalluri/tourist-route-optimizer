import React, { useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { api } from '../utils/api'

const CATEGORIES = ['historical', 'nature', 'religious', 'museum', 'entertainment', 'cultural']

export default function DecisionPanel({ attractions, routePath, setLoading, setStatus }) {
  const [budget, setBudget]       = useState(600)
  const [maxTime, setMaxTime]     = useState(400)
  const [totalCost, setTotalCost] = useState(200)
  const [totalTime, setTotalTime] = useState(180)
  const [timeSlot, setTimeSlot]   = useState('afternoon')
  const [prefCats, setPrefCats]   = useState(['historical'])
  const [depthLimit, setDepthLimit] = useState(4)
  const [utilResult, setUtilResult] = useState(null)
  const [minimaxResult, setMinimaxResult] = useState(null)
  const [euResult, setEuResult]   = useState(null)
  const [rainProb, setRainProb]   = useState(0.3)

  function toggleCat(cat) {
    setPrefCats(c => c.includes(cat) ? c.filter(x => x !== cat) : [...c, cat])
  }

  async function runUtility() {
    if (!routePath.length) return
    setLoading(true); setStatus('Computing utility...')
    try {
      const data = await api.computeUtility({
        path: routePath, total_cost: totalCost, total_time_min: totalTime,
        time_slot: timeSlot, preferred_categories: prefCats,
        budget_inr: budget, max_time_min: maxTime,
      })
      setUtilResult(data)
      setStatus(`✅ Utility: ${data.utility?.toFixed(4)}`)
    } catch { setStatus('⚠ Error') }
    setLoading(false)
  }

  async function runMinimax() {
    if (!routePath.length) return
    setLoading(true); setStatus('Running Minimax + Alpha-Beta...')
    try {
      const data = await api.runMinimax({
        attractions: routePath, depth_limit: depthLimit,
        budget_inr: budget, max_time_min: maxTime,
        preferred_categories: prefCats,
      })
      setMinimaxResult(data)
      setStatus(`✅ Minimax: value=${data.minimax_value}, pruned=${data.nodes_pruned}`)
    } catch { setStatus('⚠ Error') }
    setLoading(false)
  }

  async function runEU() {
    if (!routePath.length) return
    setLoading(true); setStatus('Computing expected utility...')
    try {
      const data = await api.expectedUtility({
        attraction_ids: routePath, weather_prob_rain: rainProb,
        preferred_categories: prefCats, budget_inr: budget, max_time_min: maxTime,
      })
      setEuResult(data)
      setStatus('✅ Expected utility computed')
    } catch { setStatus('⚠ Error') }
    setLoading(false)
  }

  async function fetchLiveWeather() {
    setLoading(true); setStatus('Fetching live weather...')
    try {
      const data = await api.getLiveWeather()
      setRainProb(data.prob_rain)
      setStatus(`✅ Live weather fetched: ${data.weather} (Rain prob: ${(data.prob_rain * 100).toFixed(0)}%)`)
    } catch {
      setStatus('⚠ Failed to fetch live weather')
    }
    setLoading(false)
  }

  const radarData = React.useMemo(() => utilResult?.components ? [
    { axis: 'Rating', val: +(utilResult.components.rating_score * 100).toFixed(1) },
    { axis: 'Cost Eff', val: +(utilResult.components.cost_efficiency * 100).toFixed(1) },
    { axis: 'Time Eff', val: +(utilResult.components.time_efficiency * 100).toFixed(1) },
    { axis: 'Preference', val: +(utilResult.components.preference_score * 100).toFixed(1) },
    { axis: 'Low Crowd', val: +((1 - utilResult.components.crowd_penalty) * 100).toFixed(1) },
  ] : [], [utilResult])

  return (
    <div className="space-y-4">
      <div className="bg-yellow-950 border border-yellow-800 rounded-xl p-4 text-sm text-yellow-200">
        <strong className="text-base">CO4 — Decision Theory</strong>
        <p className="mt-1 text-yellow-300 leading-relaxed text-sm">
          Multi-attribute utility · Minimax (tourist vs. nature) · Alpha-Beta pruning ·
          Expected utility under weather uncertainty · Bounded rationality (satisficing policy).
        </p>
      </div>

      <div className="space-y-3">
        <div className="text-sm text-slate-400">Preferred Categories</div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => toggleCat(c)}
              className={`text-sm px-3 py-2.5 rounded-xl font-medium transition-colors min-h-[44px]
                ${prefCats.includes(c) ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-sm text-slate-400 mb-1">Budget (₹)</div>
            <input title="Input field" aria-label="Input field" id="inp-2b9a02" type="number" value={budget} onChange={e => setBudget(+e.target.value)}
              className="w-full bg-slate-800 text-sm px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none min-h-[48px]" />
          </div>
          <div>
            <div className="text-sm text-slate-400 mb-1">Time Slot</div>
            <select title="Select dropdown" aria-label="Select dropdown" id="sel-14e91f" value={timeSlot} onChange={e => setTimeSlot(e.target.value)}
              className="w-full bg-slate-800 text-sm px-3 py-2.5 rounded-xl border border-slate-700 min-h-[48px]">
              <option>morning</option><option>afternoon</option><option>evening</option>
            </select>
          </div>
          <div>
            <div className="text-sm text-slate-400 mb-1">Route Cost (₹)</div>
            <input title="Input field" aria-label="Input field" id="inp-c316ee" type="number" value={totalCost} onChange={e => setTotalCost(+e.target.value)}
              className="w-full bg-slate-800 text-sm px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none min-h-[48px]" />
          </div>
          <div>
            <div className="text-sm text-slate-400 mb-1">Route Time (min)</div>
            <input title="Input field" aria-label="Input field" id="inp-e018ec" type="number" value={totalTime} onChange={e => setTotalTime(+e.target.value)}
              className="w-full bg-slate-800 text-sm px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none min-h-[48px]" />
          </div>
        </div>
      </div>

      <div className="border border-slate-700 rounded-xl p-4 space-y-3">
        <div className="text-sm font-semibold text-yellow-400">1. Utility Function U(route)</div>
        <div className="text-sm text-slate-400">Route: IDs {routePath.slice(0,5).join(' → ')}{routePath.length > 5 ? '...' : ''}</div>
        <button onClick={runUtility}
          className="w-full bg-yellow-700 hover:bg-yellow-600 text-white text-sm font-semibold py-3 rounded-xl transition-colors min-h-[48px]">
          Compute Utility
        </button>
        {utilResult && (
          <div className="space-y-2">
            <div className="text-center text-3xl font-bold text-yellow-300">
              {utilResult.utility?.toFixed(4)}
              <span className="text-xs text-slate-400 ml-2">/ ~1.0</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <Radar dataKey="val" fill="#f59e0b" fillOpacity={0.4} stroke="#f59e0b" />
              </RadarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
              {Object.entries(utilResult.components || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span>{k.replace('_', ' ')}</span>
                  <span className="text-slate-200">{(+v).toFixed(4)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border border-slate-700 rounded-xl p-4 space-y-3">
        <div className="text-sm font-semibold text-yellow-400">2. Minimax + Alpha-Beta Pruning</div>
        <div className="text-sm text-slate-400">Tourist (MAX) vs. Nature (MIN, disrupts attractions)</div>
        <div>
          <div className="text-sm text-slate-400 mb-1">Depth Limit: {depthLimit}</div>
          <input title="Input field" aria-label="Input field" id="inp-6cd4ed" type="range" min={2} max={6} value={depthLimit} onChange={e => setDepthLimit(+e.target.value)}
            className="w-full accent-yellow-500" />
        </div>
        <button onClick={runMinimax}
          className="w-full bg-yellow-700 hover:bg-yellow-600 text-white text-sm font-semibold py-3 rounded-xl transition-colors min-h-[48px]">
          Run Minimax
        </button>
        {minimaxResult && (
          <div className="text-sm space-y-1 text-slate-300">
            <div>Minimax value: <span className="text-yellow-300 font-bold">{minimaxResult.minimax_value}</span></div>
            <div>Best 1st choice: <span className="text-white">{minimaxResult.optimal_first_choice}</span></div>
            <div className="grid grid-cols-2 gap-2 text-slate-400 text-sm">
              <span>Evaluated: {minimaxResult.nodes_evaluated}</span>
              <span>Pruned: {minimaxResult.nodes_pruned}</span>
              <span>Prune ratio: {(minimaxResult.pruning_ratio * 100).toFixed(1)}%</span>
              <span>Runtime: {minimaxResult.runtime_ms} ms</span>
            </div>
            <div className="text-sm text-slate-500 mt-1">
              Alpha-Beta trace (first 6 entries):
            </div>
            {(minimaxResult.trace || []).slice(0, 6).map((t, i) => (
              <div key={i} className="text-sm text-slate-400 font-mono">
                [{t.action}] α={t.alpha?.toFixed(2)} β={t.beta?.toFixed(2)} val={t.val?.toFixed(3)}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border border-slate-700 rounded-xl p-4 space-y-3">
        <div className="text-sm font-semibold text-yellow-400">3. Expected Utility (Weather Uncertainty)</div>
        <div className="text-sm text-slate-400">EU = P(sunny)·U(sunny) + P(rain)·U(rain)</div>
        <div className="flex justify-between items-center">
          <div className="text-sm text-slate-400">P(rain) = {rainProb.toFixed(2)}</div>
          <button onClick={fetchLiveWeather} className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded-lg text-slate-300 min-h-[44px]">Live</button>
        </div>
        <div>
          <input title="Input field" aria-label="Input field" id="inp-d86adf" type="range" min={0} max={1} step={0.05} value={rainProb} onChange={e => setRainProb(+e.target.value)}
            className="w-full accent-yellow-500" />
        </div>
        <button onClick={runEU}
          className="w-full bg-yellow-700 hover:bg-yellow-600 text-white text-sm font-semibold py-3 rounded-xl transition-colors min-h-[48px]">
          Compute Expected Utility
        </button>
        {euResult && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-slate-400">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-2">Attraction</th>
                  <th className="text-right">U(sunny)</th>
                  <th className="text-right">U(rain)</th>
                  <th className="text-right">EU</th>
                  <th className="text-right">OK?</th>
                </tr>
              </thead>
              <tbody>
                {(euResult.results || []).map((r, i) => (
                  <tr key={i} className="border-b border-slate-800">
                    <td className="py-2 truncate max-w-[90px]">{r.name}</td>
                    <td className="text-right">{r.utility_sunny}</td>
                    <td className="text-right">{r.utility_rain}</td>
                    <td className="text-right text-yellow-300">{r.expected_utility}</td>
                    <td className="text-right">{r.recommended ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold border-t border-slate-700 text-yellow-300 bg-slate-800/50">
                  <td className="py-2 pl-1">Total EU</td>
                  <td className="text-right"></td>
                  <td className="text-right"></td>
                  <td className="text-right">{((euResult.results || []).reduce((acc, r) => acc + (r.expected_utility || 0), 0)).toFixed(3)}</td>
                  <td className="text-right"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
