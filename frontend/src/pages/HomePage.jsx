import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const stats = [
  { value: '4', label: 'ML Models', desc: 'ARIMA · RF · XGBoost · LSTM' },
  { value: '101h', label: 'Annual Hours Lost', desc: 'Average London driver (INRIX 2024)' },
  { value: '8–12', label: 'Min RMSE', desc: 'Best model accuracy target' },
  { value: '24h', label: 'Forecast Window', desc: 'Short-term predictions' },
]

const features = [
  {
    icon: '🛰️',
    title: 'Real-Time TfL Data',
    desc: 'Live ingestion from Transport for London Unified API — road disruptions, bus delays, tube status.',
    color: '#38bdf8',
  },
  {
    icon: '⛈️',
    title: 'Weather Integration',
    desc: 'OpenWeatherMap data fused with traffic signals. Weather improves accuracy by 10–15%.',
    color: '#8b5cf6',
  },
  {
    icon: '🤖',
    title: 'Ensemble ML',
    desc: 'Four competing models: ARIMA baseline, Random Forest, XGBoost, and LSTM deep learning.',
    color: '#10b981',
  },
  {
    icon: '⚡',
    title: 'FastAPI Backend',
    desc: 'Sub-100ms prediction endpoint with Pydantic validation and automatic OpenAPI docs.',
    color: '#f59e0b',
  },
  {
    icon: '🗺️',
    title: 'London Road Network',
    desc: 'Coverage across A40, M25, M4, A406, and all major arterial routes into the city.',
    color: '#f43f5e',
  },
  {
    icon: '📊',
    title: 'Model Evaluation',
    desc: 'RMSE, MAE, R² metrics with visual comparison across all trained models.',
    color: '#38bdf8',
  },
]

const roads = ['A40', 'A4', 'A406', 'A205', 'A2', 'M25', 'M4', 'M1']

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0)
  const ref = useRef()
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const num = parseFloat(target)
        if (isNaN(num)) return
        let start = 0
        const step = num / 40
        const timer = setInterval(() => {
          start += step
          if (start >= num) {
            setCount(num)
            clearInterval(timer)
          } else {
            setCount(Math.floor(start * 10) / 10)
          }
        }, 30)
      }
    })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target])

  return <span ref={ref}>{count}{suffix}</span>
}

export default function HomePage() {
  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section style={{
        minHeight: 'calc(100vh - 72px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px',
        position: 'relative',
        textAlign: 'center',
      }}>
        {/* Background grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(56,189,248,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56,189,248,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          mask: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
          WebkitMask: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }} />

        {/* Glow orbs */}
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '600px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(56,189,248,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '20px',
          fontSize: '12px',
          color: 'var(--accent-cyan)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.08em',
          marginBottom: '32px',
          animation: 'fadeUp 0.6s ease forwards',
        }}>
          <span>⚡</span> MSc DISSERTATION · CN7000 · 2025/2026
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(42px, 7vw, 88px)',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 0.95,
          marginBottom: '24px',
          animation: 'fadeUp 0.6s 0.1s ease both',
          maxWidth: '900px',
        }}>
          <span style={{ color: 'var(--text-primary)' }}>London Traffic</span>
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Predicted by ML
          </span>
        </h1>

        <p style={{
          fontSize: 'clamp(16px, 2vw, 20px)',
          color: 'var(--text-secondary)',
          maxWidth: '600px',
          lineHeight: 1.7,
          marginBottom: '48px',
          animation: 'fadeUp 0.6s 0.2s ease both',
          fontWeight: 300,
        }}>
          Short-term congestion forecasting for London roads using ARIMA, Random Forest,
          XGBoost and LSTM — powered by live TfL and OpenWeatherMap data.
        </p>

        {/* CTA buttons */}
        <div style={{
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          animation: 'fadeUp 0.6s 0.3s ease both',
          marginBottom: '80px',
        }}>
          <Link to="/predict" style={{
            padding: '14px 32px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 600,
            background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
            color: 'white',
            textDecoration: 'none',
            boxShadow: '0 0 32px rgba(56, 189, 248, 0.3)',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            🔮 Start Predicting
          </Link>
          <Link to="/analytics" style={{
            padding: '14px 32px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 500,
            background: 'transparent',
            color: 'var(--text-primary)',
            textDecoration: 'none',
            border: '1px solid rgba(255,255,255,0.12)',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(56,189,248,0.3)'
            e.currentTarget.style.background = 'rgba(56,189,248,0.05)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
            e.currentTarget.style.background = 'transparent'
          }}
          >
            📊 View Analytics
          </Link>
        </div>

        {/* Road badges scrolling */}
        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          animation: 'fadeUp 0.6s 0.4s ease both',
        }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', alignSelf: 'center' }}>
            COVERING:
          </span>
          {roads.map(r => (
            <span key={r} style={{
              padding: '4px 12px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
            }}>
              {r}
            </span>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section style={{
        padding: '0 24px 100px',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
        }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{
              padding: '28px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              animation: `fadeUp 0.6s ${0.1 * i}s ease both`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(56,189,248,0.2)'
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.boxShadow = '0 8px 40px rgba(56,189,248,0.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
            >
              <div style={{
                fontSize: 'clamp(32px, 4vw, 48px)',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.03em',
                lineHeight: 1,
                marginBottom: '8px',
              }}>
                {s.value}
              </div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '15px',
                color: 'var(--text-primary)',
                marginBottom: '4px',
              }}>
                {s.label}
              </div>
              <div style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
              }}>
                {s.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: '0 24px 120px',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div style={{
            fontSize: '11px',
            letterSpacing: '0.15em',
            color: 'var(--accent-cyan)',
            fontFamily: 'var(--font-mono)',
            marginBottom: '12px',
          }}>
            SYSTEM CAPABILITIES
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 4vw, 48px)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
          }}>
            Everything you need to forecast London traffic
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '16px',
        }}>
          {features.map((f, i) => (
            <div key={f.title} style={{
              padding: '28px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              transition: 'all 0.3s ease',
              cursor: 'default',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = `${f.color}33`
              e.currentTarget.style.background = 'var(--bg-card-hover)'
              e.currentTarget.style.transform = 'translateY(-4px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.background = 'var(--bg-card)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
            >
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: `${f.color}15`,
                border: `1px solid ${f.color}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                marginBottom: '16px',
              }}>
                {f.icon}
              </div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '17px',
                color: 'var(--text-primary)',
                marginBottom: '10px',
                letterSpacing: '-0.01em',
              }}>
                {f.title}
              </h3>
              <p style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
              }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{
        padding: '0 24px 120px',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        <div style={{
          padding: '60px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, rgba(56,189,248,0.1), rgba(139,92,246,0.1))',
          border: '1px solid rgba(56,189,248,0.15)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: '-50%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '400px',
            height: '300px',
            background: 'radial-gradient(ellipse, rgba(56,189,248,0.08), transparent)',
          }} />
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 4vw, 40px)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            marginBottom: '16px',
          }}>
            Ready to predict your commute?
          </h2>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '16px',
            marginBottom: '32px',
            fontWeight: 300,
          }}>
            Select a road, set your weather conditions, and get an ML-powered delay forecast in seconds.
          </p>
          <Link to="/predict" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '14px 36px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 600,
            background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
            color: 'white',
            textDecoration: 'none',
            boxShadow: '0 0 40px rgba(56,189,248,0.25)',
          }}>
            🔮 Launch Predictor →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '32px 24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '13px',
        fontFamily: 'var(--font-mono)',
      }}>
        Smart Urban Transit · MSc Dissertation 2025/2026 · Hari Rajesh Gottipati · CN7000
      </footer>
    </div>
  )
}
