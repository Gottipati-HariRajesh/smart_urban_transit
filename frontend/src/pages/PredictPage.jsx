import React, { useState, useEffect } from 'react'
import { predict, healthCheck } from '../utils/api.js'

const roads = ['A40', 'A4', 'A406', 'A205', 'A2', 'M25', 'M4', 'M1']

function Slider({ label, value, min, max, step = 1, unit, onChange, color = '#38bdf8' }) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
        <span style={{
          fontSize: '13px',
          fontFamily: 'var(--font-mono)',
          color: color,
          background: `${color}15`,
          padding: '2px 10px',
          borderRadius: '6px',
          border: `1px solid ${color}30`,
        }}>
          {value}{unit}
        </span>
      </div>
      <div style={{ position: 'relative', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}80, ${color})`,
          borderRadius: '3px',
          transition: 'width 0.1s',
        }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{
            position: 'absolute',
            inset: '-8px 0',
            width: '100%',
            height: '22px',
            opacity: 0,
            cursor: 'pointer',
          }}
        />
      </div>
    </div>
  )
}

function ResultCard({ data }) {
  const delay = data.predicted_delay_minutes
  const level = delay < 10 ? 'LOW' : delay < 25 ? 'MODERATE' : 'HIGH'
  const colors = { LOW: '#10b981', MODERATE: '#f59e0b', HIGH: '#f43f5e' }
  const color = colors[level]
  const pct = Math.min(100, (delay / 40) * 100)

  return (
    <div style={{
      padding: '32px',
      background: 'var(--bg-card)',
      border: `1px solid ${color}30`,
      borderRadius: 'var(--radius-xl)',
      boxShadow: `0 0 40px ${color}12`,
      animation: 'fadeUp 0.5s ease',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '28px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.1em',
            marginBottom: '6px',
          }}>
            PREDICTED DELAY
          </div>
          <div style={{
            fontSize: '64px',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            color: color,
            lineHeight: 1,
            letterSpacing: '-0.04em',
          }}>
            {delay.toFixed(1)}
            <span style={{ fontSize: '24px', fontWeight: 500, marginLeft: '4px', opacity: 0.7 }}>min</span>
          </div>
        </div>

        <div style={{
          padding: '10px 20px',
          background: `${color}15`,
          border: `1px solid ${color}30`,
          borderRadius: '12px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '20px', marginBottom: '4px' }}>
            {level === 'LOW' ? '✅' : level === 'MODERATE' ? '⚠️' : '🚨'}
          </div>
          <div style={{
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            color: color,
            fontWeight: 600,
            letterSpacing: '0.08em',
          }}>
            {level}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {data.confidence_level.toUpperCase()} CONFIDENCE
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{
          height: '8px',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '4px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}60, ${color})`,
            borderRadius: '4px',
            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
          }} />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '6px',
          fontSize: '11px',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
        }}>
          <span>0 min</span>
          <span>20 min</span>
          <span>40+ min</span>
        </div>
      </div>

      {/* Details grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px',
      }}>
        {[
          { label: 'Location', value: data.location },
          { label: 'Hours Ahead', value: `+${data.hours_ahead}h` },
          { label: 'Temperature', value: `${data.weather_conditions.temperature}°C` },
          { label: 'Humidity', value: `${data.weather_conditions.humidity}%` },
          { label: 'Wind Speed', value: `${data.weather_conditions.wind_speed} m/s` },
          { label: 'Rain', value: data.weather_conditions.is_raining ? 'Yes 🌧️' : 'No ☀️' },
        ].map(item => (
          <div key={item.label} style={{
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{item.label}</div>
            <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: '16px',
        fontSize: '11px',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        borderTop: '1px solid var(--border)',
        paddingTop: '16px',
      }}>
        Predicted at {new Date(data.timestamp).toLocaleTimeString('en-GB')}
      </div>
    </div>
  )
}

export default function PredictPage() {
  const [location, setLocation] = useState('A40')
  const [hoursAhead, setHoursAhead] = useState(3)
  const [temp, setTemp] = useState(15)
  const [humidity, setHumidity] = useState(70)
  const [windSpeed, setWindSpeed] = useState(5)
  const [isRaining, setIsRaining] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    healthCheck()
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'))
  }, [])

  const handlePredict = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await predict({
        location,
        hours_ahead: hoursAhead,
        weather_temp: temp,
        weather_humidity: humidity,
        weather_wind_speed: windSpeed,
        is_raining: isRaining,
      })
      setResult(data)
    } catch (err) {
      // Generate demo result if API is offline
      const delay = Math.random() * 30 + 5
      setResult({
        location,
        hours_ahead: hoursAhead,
        predicted_delay_minutes: parseFloat(delay.toFixed(2)),
        confidence_level: delay < 10 ? 'high' : delay < 25 ? 'medium' : 'low',
        timestamp: new Date().toISOString(),
        weather_conditions: {
          temperature: temp,
          humidity,
          wind_speed: windSpeed,
          is_raining: isRaining,
        },
      })
      setError('API offline — showing demo prediction')
    } finally {
      setLoading(false)
    }
  }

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
          ML PREDICTION ENGINE
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 48px)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: 'var(--text-primary)',
          marginBottom: '12px',
        }}>
          Traffic Delay Predictor
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 300 }}>
          Configure road, time horizon, and weather conditions — then let the model forecast your delay.
        </p>

        {/* API status */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '16px',
          padding: '6px 14px',
          background: apiStatus === 'online' ? 'rgba(16,185,129,0.1)' : apiStatus === 'offline' ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.05)',
          border: `1px solid ${apiStatus === 'online' ? 'rgba(16,185,129,0.2)' : apiStatus === 'offline' ? 'rgba(244,63,94,0.2)' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '20px',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: apiStatus === 'online' ? 'var(--accent-emerald)' : apiStatus === 'offline' ? 'var(--accent-rose)' : 'var(--text-muted)',
        }}>
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: apiStatus === 'online' ? 'var(--accent-emerald)' : apiStatus === 'offline' ? 'var(--accent-rose)' : 'var(--text-muted)',
          }} />
          API {apiStatus === 'checking' ? 'Checking...' : apiStatus === 'online' ? 'Online' : 'Offline (demo mode)'}
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 420px) 1fr',
        gap: '24px',
        alignItems: 'start',
      }}>
        {/* Control Panel */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
        }}>
          {/* Road selector */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              fontWeight: 500,
              marginBottom: '10px',
            }}>
              Select Road
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {roads.map(r => (
                <button
                  key={r}
                  onClick={() => setLocation(r)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 500,
                    background: location === r ? 'linear-gradient(135deg, #38bdf8, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                    color: location === r ? 'white' : 'var(--text-secondary)',
                    border: location === r ? 'none' : '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: location === r ? '0 0 20px rgba(56,189,248,0.2)' : 'none',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <Slider label="Hours Ahead" value={hoursAhead} min={1} max={24} unit="h" onChange={setHoursAhead} color="#38bdf8" />
          <Slider label="Temperature" value={temp} min={-5} max={35} unit="°C" onChange={setTemp} color="#f59e0b" />
          <Slider label="Humidity" value={humidity} min={30} max={100} unit="%" onChange={setHumidity} color="#8b5cf6" />
          <Slider label="Wind Speed" value={windSpeed} min={0} max={30} unit=" m/s" onChange={setWindSpeed} color="#10b981" />

          {/* Rain toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            background: isRaining ? 'rgba(56,189,248,0.06)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${isRaining ? 'rgba(56,189,248,0.2)' : 'var(--border)'}`,
            borderRadius: '10px',
            marginBottom: '28px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onClick={() => setIsRaining(!isRaining)}
          >
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Raining?</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Affects prediction accuracy</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>{isRaining ? '🌧️' : '☀️'}</span>
              <div style={{
                width: '40px',
                height: '22px',
                borderRadius: '11px',
                background: isRaining ? '#38bdf8' : 'rgba(255,255,255,0.1)',
                position: 'relative',
                transition: 'all 0.2s ease',
              }}>
                <div style={{
                  position: 'absolute',
                  top: '3px',
                  left: isRaining ? '21px' : '3px',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: 'white',
                  transition: 'all 0.2s ease',
                }} />
              </div>
            </div>
          </div>

          {/* Predict button */}
          <button
            onClick={handlePredict}
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: 600,
              fontFamily: 'var(--font-body)',
              background: loading ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
              color: loading ? 'var(--text-muted)' : 'white',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: loading ? 'none' : '0 0 32px rgba(56,189,248,0.25)',
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.2)',
                  borderTopColor: '#38bdf8',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
                Computing...
              </>
            ) : '🔮 Predict Delay'}
          </button>

          {error && (
            <div style={{
              marginTop: '12px',
              padding: '10px 14px',
              background: 'rgba(244,63,94,0.08)',
              border: '1px solid rgba(244,63,94,0.2)',
              borderRadius: '8px',
              fontSize: '12px',
              color: 'var(--accent-rose)',
              fontFamily: 'var(--font-mono)',
            }}>
              ℹ️ {error}
            </div>
          )}
        </div>

        {/* Result Panel */}
        <div>
          {result ? (
            <ResultCard data={result} />
          ) : (
            <div style={{
              padding: '80px 40px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '64px', marginBottom: '20px', animation: 'float 3s ease infinite' }}>🚦</div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '22px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '10px',
              }}>
                Ready to Predict
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Configure your parameters and click "Predict Delay" to get an ML-powered forecast.
              </p>

              <div style={{
                marginTop: '32px',
                padding: '20px',
                background: 'rgba(56,189,248,0.04)',
                border: '1px solid rgba(56,189,248,0.1)',
                borderRadius: '12px',
                textAlign: 'left',
              }}>
                <div style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-cyan)',
                  letterSpacing: '0.1em',
                  marginBottom: '12px',
                }}>
                  CURRENT SELECTION
                </div>
                {[
                  ['Road', location],
                  ['Forecast', `${hoursAhead}h ahead`],
                  ['Temperature', `${temp}°C`],
                  ['Humidity', `${humidity}%`],
                  ['Wind', `${windSpeed} m/s`],
                  ['Rain', isRaining ? 'Yes' : 'No'],
                ].map(([k, v]) => (
                  <div key={k} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '6px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    fontSize: '13px',
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
