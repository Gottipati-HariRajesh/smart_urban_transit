import React, { useState, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { getHistoricalData } from '../utils/api.js'

// ─── Shared chart tooltip ─────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0d1424',
      border: '1px solid rgba(56,189,248,0.25)',
      borderRadius: '10px',
      padding: '10px 14px',
      fontSize: '13px',
      fontFamily: 'var(--font-mono)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || '#38bdf8' }}>
          {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          {p.name === 'r2' ? '' : ' min'}
        </div>
      ))}
    </div>
  )
}

// ─── KPI card ─────────────────────────────────────────────────────────────────
function MetricCard({ icon, title, value, sub, color = '#38bdf8' }) {
  return (
    <div
      style={{
        padding: '24px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        transition: 'all 0.3s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = `${color}40`
        e.currentTarget.style.transform = 'translateY(-3px)'
        e.currentTarget.style.boxShadow = `0 8px 32px ${color}15`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div style={{ fontSize: '24px', marginBottom: '10px' }}>{icon}</div>
      <div style={{
        fontSize: '32px',
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        color,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        marginBottom: '6px',
      }}>
        {value}
      </div>
      <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>{title}</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>{sub}</div>
    </div>
  )
}

// ─── Source badge ─────────────────────────────────────────────────────────────
function SourceBadge({ source }) {
  const cfg = {
    processed_features: { color: '#10b981', label: '✅ Live — processed_features.csv', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)' },
    raw_tfl_disruptions: { color: '#38bdf8', label: '🛰️ Live — raw TfL disruptions CSV', bg: 'rgba(56,189,248,0.08)', border: 'rgba(56,189,248,0.25)' },
    api: { color: '#38bdf8', label: '🛰️ Live — TfL API', bg: 'rgba(56,189,248,0.08)', border: 'rgba(56,189,248,0.25)' },
    mock: { color: '#38bdf8', label: '', bg: 'rgba(56,189,248,0.25)', border: 'rgba(56,189,248,0.25)' },
  }
  const c = cfg[source] || cfg.mock
  return (
    <div style={{
      display: 'inline-block',
      padding: '5px 14px',
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: '20px',
      fontSize: '12px',
      color: c.color,
      fontFamily: 'var(--font-mono)',
      marginTop: '14px',
    }}>
      {c.label}
    </div>
  )
}

// ─── Line status panel ────────────────────────────────────────────────────────
const STATUS_COLORS = {
  'Good Service': '#10b981',
  'Minor Delays': '#f59e0b',
  'Severe Delays': '#f43f5e',
  'Part Suspended': '#f43f5e',
  'Suspended': '#f43f5e',
  'Part Closure': '#f59e0b',
  'Planned Closure': '#8b5cf6',
}

function statusColor(s) {
  for (const [k, v] of Object.entries(STATUS_COLORS)) {
    if (s?.includes(k)) return v
  }
  return '#8da0bc'
}

function LineStatusPanel({ lines }) {
  if (!lines?.length) return (
    <div style={{
      padding: '32px',
      textAlign: 'center',
      color: 'var(--text-muted)',
      fontSize: '14px',
      fontFamily: 'var(--font-mono)',
    }}>
      No live line data yet — run <code style={{ color: 'var(--accent-cyan)' }}>collect_tfl_data.py</code> first
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {lines.map(line => {
        const color = statusColor(line.status)
        const isGood = line.status?.toLowerCase().includes('good')
        return (
          <div key={line.line_id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 6px ${color}`,
              flexShrink: 0,
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>
                {line.line_name}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {line.mode}
              </div>
            </div>
            <div style={{
              fontSize: '12px',
              color,
              fontFamily: 'var(--font-mono)',
              fontWeight: isGood ? 400 : 600,
            }}>
              {line.status}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Road status panel ────────────────────────────────────────────────────────
function RoadStatusPanel({ roads }) {
  if (!roads?.length) return (
    <div style={{
      padding: '32px',
      textAlign: 'center',
      color: 'var(--text-muted)',
      fontSize: '14px',
      fontFamily: 'var(--font-mono)',
    }}>
      No road data yet — run <code style={{ color: 'var(--accent-cyan)' }}>collect_tfl_data.py</code> first
    </div>
  )

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '12px',
    }}>
      {roads.map(r => {
        const color = statusColor(r.status_description)
        return (
          <div key={r.road_id} style={{
            padding: '16px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
          }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '20px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '4px',
            }}>
              {r.road_id?.toUpperCase()}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              {r.display_name}
            </div>
            <div style={{
              fontSize: '12px',
              color,
              fontFamily: 'var(--font-mono)',
            }}>
              {r.status_description || r.status_severity || 'Unknown'}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Model comparison table ───────────────────────────────────────────────────
const MODEL_COLORS = {
  ARIMA: '#f43f5e',
  'Random Forest': '#f59e0b',
  XGBoost: '#10b981',
  LSTM: '#8b5cf6',
}

function ModelTable({ models }) {
  const sorted = [...models].sort((a, b) => a.rmse - b.rmse)
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        marginBottom: '24px',
      }}>
        {/* RMSE / MAE chart */}
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
            RMSE & MAE — lower is better (minutes)
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sorted} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} />
              <YAxis type="category" dataKey="model" tick={{ fill: '#8da0bc', fontSize: 12 }} axisLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rmse" fill="#f43f5e" radius={[0, 4, 4, 0]} opacity={0.85} />
              <Bar dataKey="mae" fill="#f59e0b" radius={[0, 4, 4, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* R² chart */}
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
            R² SCORE — higher is better (max 1.0)
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sorted} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" domain={[0, 1]} tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} />
              <YAxis type="category" dataKey="model" tick={{ fill: '#8da0bc', fontSize: 12 }} axisLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="r2" radius={[0, 4, 4, 0]}>
                {sorted.map((m, i) => (
                  <Cell key={i} fill={MODEL_COLORS[m.model] || '#38bdf8'} opacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {['Model', 'RMSE (min)', 'MAE (min)', 'R²', 'Rank'].map(h => (
              <th key={h} style={{
                padding: '10px 16px',
                textAlign: 'left',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.08em',
                fontWeight: 500,
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((m, i) => (
            <tr key={m.model} style={{
              borderBottom: '1px solid rgba(255,255,255,0.03)',
              background: i === 0 ? 'rgba(16,185,129,0.04)' : 'transparent',
            }}>
              <td style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: MODEL_COLORS[m.model] }} />
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{m.model}</span>
                </div>
              </td>
              <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', color: '#f43f5e' }}>{m.rmse}</td>
              <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', color: '#f59e0b' }}>{m.mae}</td>
              <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', color: '#10b981' }}>{m.r2}</td>
              <td style={{ padding: '12px 16px' }}>
                {i === 0 && (
                  <span style={{
                    padding: '3px 10px',
                    background: 'rgba(16,185,129,0.15)',
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: '6px',
                    fontSize: '11px',
                    color: '#10b981',
                    fontFamily: 'var(--font-mono)',
                  }}>🏆 BEST</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'hourly', label: 'Hourly Patterns' },
  { id: 'daily', label: 'Day of Week' },
  { id: 'weekly', label: 'Weekly Trend' },
  { id: 'models', label: 'Model Comparison' },
]

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('hourly')
  const [chartData, setChartData] = useState(null)
  const [source, setSource] = useState('loading')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getHistoricalData().then(({ data, source: src }) => {
      setChartData(data)
      setSource(src)
      setLoading(false)
    })
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
      <div style={{
        width: '36px', height: '36px',
        border: '3px solid rgba(56,189,248,0.2)',
        borderTopColor: '#38bdf8',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
        Fetching TfL data...
      </div>
    </div>
  )

  const { hourly, daily, weekly, models, line_status, road_status } = chartData

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '48px' }}>
        <div style={{
          fontSize: '11px',
          letterSpacing: '0.15em',
          color: 'var(--accent-cyan)',
          fontFamily: 'var(--font-mono)',
          marginBottom: '10px',
        }}>
          HISTORICAL ANALYSIS
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 48px)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: 'var(--text-primary)',
          marginBottom: '12px',
        }}>
          Traffic Analytics
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 300 }}>
          Historical patterns, model performance, and live TfL delay data.
        </p>
        <SourceBadge source={source} />
      </div>

      {/* KPI cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '40px',
      }}>
        <MetricCard icon="🏆" title="Best RMSE" value="10.1 min" sub="XGBoost model" color="#10b981" />
        <MetricCard icon="📈" title="Best R²" value="0.82" sub="82% variance explained" color="#38bdf8" />
        <MetricCard icon="⚡" title="Rush Hour Peak" value="~28 min" sub="07:00–09:00 / 17:00–19:00" color="#f43f5e" />
        <MetricCard icon="🛰️" title="Data Sources" value="3" sub="TfL · OpenWeather · DfT" color="#8b5cf6" />
      </div>

      {/* Tab nav */}
      <div style={{
        display: 'flex',
        gap: '4px',
        marginBottom: '24px',
        padding: '4px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        width: 'fit-content',
        flexWrap: 'wrap',
      }}>
        {TABS.map(tab => {
          const isLive = tab.id === 'live'
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: active ? 600 : 400,
                background: active
                  ? isLive ? 'rgba(244,63,94,0.12)' : 'rgba(56,189,248,0.12)'
                  : 'transparent',
                color: active
                  ? isLive ? 'var(--accent-rose)' : 'var(--accent-cyan)'
                  : 'var(--text-secondary)',
                border: active
                  ? isLive ? '1px solid rgba(244,63,94,0.25)' : '1px solid rgba(56,189,248,0.2)'
                  : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Chart card */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        padding: '32px',
      }}>
        {/* ── HOURLY ── */}
        {activeTab === 'hourly' && (
          <>
            <ChartHeader
              title="Average Delay by Hour of Day"
              sub={source === 'mock' ? 'Sample data — run collect_tfl_data.py for real patterns' : 'Derived from your TfL collection data'}
            />
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={hourly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} />
                <YAxis tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} tickFormatter={v => `${v}m`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="delay" stroke="#38bdf8" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#38bdf8', stroke: '#111827', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}

        {/* ── DAILY ── */}
        {activeTab === 'daily' && (
          <>
            <ChartHeader
              title="Average Delay by Day of Week"
              sub="Weekday vs weekend congestion — purple bars are weekends"
            />
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={daily} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#4a607a', fontSize: 12, fontFamily: 'var(--font-mono)' }} axisLine={false} />
                <YAxis tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickFormatter={v => `${v}m`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="delay" radius={[6, 6, 0, 0]}>
                  {daily.map((entry, i) => (
                    <Cell key={i} fill={i >= 5 ? '#8b5cf6' : '#38bdf8'} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {/* ── WEEKLY ── */}
        {activeTab === 'weekly' && (
          <>
            <ChartHeader
              title="28-Day Delay Trend"
              sub="Rolling daily average across all monitored roads"
            />
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: '#4a607a', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} interval={3} />
                <YAxis tick={{ fill: '#4a607a', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} tickFormatter={v => `${v.toFixed(0)}m`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="delay" stroke="#8b5cf6" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#8b5cf6', stroke: '#111827', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}

        {/* ── MODELS ── */}
        {activeTab === 'models' && (
          <>
            <ChartHeader
              title="Model Performance Comparison"
              sub="Target benchmarks from literature. Update after training your models."
            />
            <ModelTable models={models} />
          </>
        )}

        {/* ── LIVE STATUS ── */}
        {activeTab === 'live' && (
          <>
            <ChartHeader
              title="Live TfL Status"
              sub={line_status?.length ? `${line_status.length} lines monitored — last snapshot from your collection` : 'No live data yet — start collect_tfl_data.py to populate this panel'}
            />

            {/* Road status */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                letterSpacing: '0.08em',
                marginBottom: '14px',
              }}>
                ROAD STATUS (from journey_times CSV)
              </div>
              <RoadStatusPanel roads={road_status} />
            </div>

            {/* Line status */}
            <div>
              <div style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                letterSpacing: '0.08em',
                marginBottom: '14px',
              }}>
                TUBE / BUS / DLR STATUS (from line_status CSV)
              </div>
              <LineStatusPanel lines={line_status} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function ChartHeader({ title, sub }) {
  return (
    <>
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '20px',
        fontWeight: 700,
        marginBottom: '6px',
        color: 'var(--text-primary)',
        letterSpacing: '-0.02em',
      }}>
        {title}
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '28px' }}>{sub}</p>
    </>
  )
}