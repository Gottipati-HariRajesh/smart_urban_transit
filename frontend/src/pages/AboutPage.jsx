import React from 'react'
import { Link } from 'react-router-dom'

const techStack = {
  Frontend: ['React 18 + Vite', 'React Router v6', 'Recharts for data viz', 'Framer Motion', 'Vanilla CSS (no framework)'],
  Backend: ['FastAPI (Python)', 'XGBoost / Random Forest', 'LSTM (TensorFlow)', 'ARIMA (statsmodels)', 'Pydantic validation'],
  Data: ['TfL Unified API', 'OpenWeatherMap API', 'DfT Road Traffic Counts', 'Pandas + NumPy', 'scikit-learn pipelines'],
  Deployment: ['Uvicorn ASGI server', 'CORS middleware', 'RESTful endpoints', 'Render.com (optional)', 'GitHub Actions CI'],
}

const timeline = [
  { week: 'Weeks 1–2', task: 'Setup & Literature Review', done: true },
  { week: 'Weeks 3–4', task: 'Data Collection & Preprocessing', done: true },
  { week: 'Weeks 5–6', task: 'ARIMA Baseline Model', done: true },
  { week: 'Weeks 7–8', task: 'Ensemble Models (RF, XGBoost)', done: true },
  { week: 'Weeks 9–10', task: 'LSTM & Model Comparison', done: true },
  { week: 'Week 11', task: 'API Development', done: true },
  { week: 'Week 12', task: 'Deployment', done: true },
  { week: 'Week 13', task: 'Frontend & Integration', done: true },
  { week: 'Week 14', task: 'Testing & Documentation', done: true },
]

export default function AboutPage() {
  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '60px', textAlign: 'center' }}>
        <div style={{
          fontSize: '11px',
          letterSpacing: '0.15em',
          color: 'var(--accent-cyan)',
          fontFamily: 'var(--font-mono)',
          marginBottom: '10px',
        }}>
          MSc DISSERTATION · CN7000
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(32px, 5vw, 56px)',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: 'var(--text-primary)',
          marginBottom: '16px',
        }}>
          About This Project
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '17px',
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: 1.7,
          fontWeight: 300,
        }}>
          Smart Urban Transit — a machine learning system to predict short-term traffic congestion
          and public transit delays in London using open data.
        </p>
      </div>

      {/* Project overview */}
      <div style={{
        padding: '32px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '24px',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginBottom: '16px',
          letterSpacing: '-0.02em',
        }}>
          Problem Statement
        </h2>
        <p style={{
          color: 'var(--text-secondary)',
          lineHeight: 1.8,
          fontSize: '15px',
          fontWeight: 300,
        }}>
          London faces severe traffic congestion — drivers lose an average of <strong style={{ color: 'var(--accent-cyan)' }}>101 hours annually</strong> (INRIX 2024).
          This project builds a predictive system to forecast congestion 1 hour to 1 day ahead, help commuters
          make informed travel decisions, and support urban transport planning using open government data.
        </p>
      </div>

      {/* Developer card */}
      <div style={{
        padding: '28px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '20px',
        flexWrap: 'wrap',
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          flexShrink: 0,
        }}>
          👨‍💻
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '11px',
            color: 'var(--accent-cyan)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.1em',
            marginBottom: '4px',
          }}>
            STUDENT RESEARCHER
          </div>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}>
            Hari Rajesh Gottipati
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Student ID: 2870310 · Supervisor: Dr. Mohamed Chahine Ghanem
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '8px',
          }}>
            {[
              { label: 'Module', value: 'CN7000' },
              { label: 'Year', value: '2025/2026' },
              { label: 'Deadline', value: '08 May 2026' },
              { label: 'Degree', value: 'MSc' },
            ].map(item => (
              <div key={item.label} style={{
                padding: '10px 14px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
              }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.label}</div>
                <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div style={{
        padding: '32px',
        background: 'linear-gradient(135deg, rgba(56,189,248,0.06), rgba(139,92,246,0.06))',
        border: '1px solid rgba(56,189,248,0.12)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '24px',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginBottom: '24px',
          letterSpacing: '-0.02em',
        }}>
          Technology Stack
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
        }}>
          {Object.entries(techStack).map(([category, items]) => (
            <div key={category}>
              <div style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent-cyan)',
                letterSpacing: '0.1em',
                marginBottom: '12px',
                fontWeight: 600,
              }}>
                {category.toUpperCase()}
              </div>
              {items.map(item => (
                <div key={item} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px 0',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background: 'var(--accent-cyan)',
                    flexShrink: 0,
                  }} />
                  {item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Project timeline */}
      <div style={{
        padding: '32px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '24px',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginBottom: '24px',
          letterSpacing: '-0.02em',
        }}>
          Project Timeline
        </h2>
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute',
            left: '15px',
            top: '8px',
            bottom: '8px',
            width: '2px',
            background: 'linear-gradient(to bottom, #38bdf8, #8b5cf6)',
            opacity: 0.3,
          }} />
          {timeline.map((item, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: '20px',
              marginBottom: '16px',
              alignItems: 'flex-start',
            }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: item.done ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.06)',
                border: item.done ? 'none' : '2px solid rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                zIndex: 1,
              }}>
                {item.done ? (
                  <span style={{ fontSize: '14px' }}>✓</span>
                ) : (
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.2)',
                  }} />
                )}
              </div>
              <div style={{ paddingTop: '4px' }}>
                <div style={{
                  fontSize: '11px',
                  color: item.done ? 'var(--accent-emerald)' : 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.06em',
                  marginBottom: '2px',
                }}>
                  {item.week}
                </div>
                <div style={{
                  fontSize: '14px',
                  color: item.done ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: item.done ? 500 : 400,
                }}>
                  {item.task}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{
        padding: '20px 24px',
        background: 'rgba(245, 158, 11, 0.06)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '24px',
        display: 'flex',
        gap: '14px',
        alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: '20px', flexShrink: 0 }}>⚠️</span>
        <div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            color: 'var(--accent-amber)',
            fontSize: '14px',
            marginBottom: '6px',
          }}>
            Academic & Advisory Use Only
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Predictions are estimates, not guarantees. This system is developed for academic purposes and
            should not be used for safety-critical decisions. All data from public APIs under their
            respective licences (TfL Open Government Licence, OpenWeatherMap ToS).
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <Link to="/predict" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '14px 32px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
          color: 'white',
          textDecoration: 'none',
          fontSize: '15px',
          fontWeight: 600,
          boxShadow: '0 0 32px rgba(56,189,248,0.25)',
        }}>
          🔮 Try the Predictor
        </Link>
      </div>
    </div>
  )
}
