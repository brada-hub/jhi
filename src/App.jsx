import React, { useState, useEffect } from 'react';
import './App.css';

// 1. Datos precargados del Caso de Estudio
const INITIAL_CARDS = [
  { id: 'card-c1', text: "Router de Wi-Fi antiguo y sobrecargado", type: 'causas', details: "Un hardware obsoleto incapaz de soportar la concurrencia de clientes navegando al mismo tiempo en el local." },
  { id: 'card-c2', text: "Máquina de espresso sin mantenimiento adecuado", type: 'causas', details: "Falta de limpieza profunda y calibración regular que resulta en café quemado o inconsistente." },
  { id: 'card-c3', text: "Malas condiciones de higiene en el local", type: 'causas', details: "Falta de limpieza constante en mesas y barra, generando una mala primera impresión visual." },
  { id: 'card-p1', text: "Elevado índice de quejas por servicio de Wi-Fi y calidad del café", type: 'problema', details: "El conflicto medular y foco principal de insatisfacción reportado directamente por los usuarios." },
  { id: 'card-e1', text: "Comentarios virales críticos en TikTok", type: 'efectos', details: "Clientes insatisfechos compartiendo su mala experiencia en video, dañando el alcance digital." },
  { id: 'card-e2', text: "Caída del 40% en las ventas mensuales", type: 'efectos', details: "Consecuencia económica directa debido a la pérdida sistemática de clientes frecuentes." },
  { id: 'card-e3', text: "Pérdida de prestigio de la cafetería", type: 'efectos', details: "El deterioro de la marca frente a competidores directos en la zona comercial local." }
];

// 2. Definición de los Dropzones (Ranuras del Árbol)
// Strict percentage positions to overlay perfectly on our 1200x800 viewBox SVG
const SLOT_DEFINITIONS = {
  'efectos-1': { targetType: 'efectos', label: "Efecto Colateral", x: '22%', y: '25%' },
  'efectos-2': { targetType: 'efectos', label: "Efecto Primario", x: '50%', y: '12%' },
  'efectos-3': { targetType: 'efectos', label: "Efecto Secundario", x: '78%', y: '25%' },
  'problema-1': { targetType: 'problema', label: "Problema Central", x: '50%', y: '52%' },
  'causas-1': { targetType: 'causas', label: "Causa Directa", x: '25%', y: '85%' },
  'causas-2': { targetType: 'causas', label: "Causa Directa", x: '50%', y: '88%' },
  'causas-3': { targetType: 'causas', label: "Causa Directa", x: '75%', y: '85%' }
};

// Utilidad para desordenar
const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

// Generador de Confeti Puro CSS
const ConfettiGenerator = () => {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'];
    const generated = Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * -20}%`,
      size: `${Math.random() * 8 + 6}px`,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: `${Math.random() * 3}s`,
      duration: `${Math.random() * 2 + 3}s`,
      angle: `${Math.random() * 360}deg`
    }));
    setParticles(generated);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 99, overflow: 'hidden' }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: p.left, top: p.top, width: p.size, height: p.size,
          backgroundColor: p.color, borderRadius: Math.random() > 0.5 ? '50%' : '0%', opacity: 0.9,
          transform: `rotate(${p.angle})`, animation: `fall ${p.duration} linear ${p.delay} infinite`,
        }} />
      ))}
      <style>{`@keyframes fall { 0% { top: -5%; transform: translateX(0) rotate(0deg); } 50% { transform: translateX(30px) rotate(180deg); } 100% { top: 105%; transform: translateX(-30px) rotate(360deg); } }`}</style>
    </div>
  );
};

export default function App() {
  const [bankCards, setBankCards] = useState([]);
  const [slots, setSlots] = useState({
    'efectos-1': null, 'efectos-2': null, 'efectos-3': null,
    'problema-1': null,
    'causas-1': null, 'causas-2': null, 'causas-3': null
  });
  const [validation, setValidation] = useState({
    'efectos-1': null, 'efectos-2': null, 'efectos-3': null,
    'problema-1': null,
    'causas-1': null, 'causas-2': null, 'causas-3': null
  });

  // REACT-BASED DRAG & DROP STATE (No dataTransfer unreliability)
  const [dragState, setDragState] = useState({ cardId: null, source: null });
  const [dragOverSlotId, setDragOverSlotId] = useState(null);
  
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    setBankCards(shuffleArray(INITIAL_CARDS));
    setSlots({ 'efectos-1': null, 'efectos-2': null, 'efectos-3': null, 'problema-1': null, 'causas-1': null, 'causas-2': null, 'causas-3': null });
    setValidation({ 'efectos-1': null, 'efectos-2': null, 'efectos-3': null, 'problema-1': null, 'causas-1': null, 'causas-2': null, 'causas-3': null });
    setDragState({ cardId: null, source: null });
    setDragOverSlotId(null);
    setShowExplanation(false);
  };

  // Drag & Drop Handlers
  const handleDragStart = (e, cardId, source) => {
    // Usamos el estado de React para mayor fiabilidad entre componentes (mucho mejor que dataTransfer en React)
    setDragState({ cardId, source });
  };

  const handleDragEnd = () => {
    setDragState({ cardId: null, source: null });
    setDragOverSlotId(null);
  };

  const handleDragOver = (e, slotId) => {
    e.preventDefault(); // CRÍTICO para permitir drop
    if (dragState.cardId && dragOverSlotId !== slotId) {
      setDragOverSlotId(slotId);
    }
  };

  const handleDragLeave = (e, slotId) => {
    e.preventDefault();
    if (dragOverSlotId === slotId) {
      setDragOverSlotId(null);
    }
  };

  const handleDrop = (e, targetSlotId) => {
    e.preventDefault();
    const { cardId, source } = dragState;
    setDragOverSlotId(null);
    setDragState({ cardId: null, source: null });
    
    if (!cardId) return;

    const card = INITIAL_CARDS.find(c => c.id === cardId);
    if (!card) return;

    const existingCardInTarget = slots[targetSlotId];

    // Actualizar ranuras
    setSlots(prev => {
      const nextSlots = { ...prev };
      if (source !== 'bank') nextSlots[source] = null;
      nextSlots[targetSlotId] = card;
      return nextSlots;
    });

    // Actualizar banco
    setBankCards(prev => {
      let nextBank = [...prev];
      if (source === 'bank') {
        nextBank = nextBank.filter(c => c.id !== cardId);
      }
      if (existingCardInTarget) {
        nextBank.push(existingCardInTarget);
      }
      return nextBank;
    });

    // Validar
    const targetType = SLOT_DEFINITIONS[targetSlotId].targetType;
    const isCorrect = card.type === targetType;

    setValidation(prev => {
      const nextVal = { ...prev };
      if (source !== 'bank') nextVal[source] = null;
      nextVal[targetSlotId] = isCorrect ? 'correct' : 'incorrect';
      return nextVal;
    });
  };

  const handleCardClick = (slotId) => {
    const card = slots[slotId];
    if (!card) return;
    setSlots(prev => ({ ...prev, [slotId]: null }));
    setValidation(prev => ({ ...prev, [slotId]: null }));
    setBankCards(prev => [...prev, card]);
  };

  const correctCount = Object.keys(slots).reduce((count, slotId) => {
    return count + (validation[slotId] === 'correct' ? 1 : 0);
  }, 0);

  const isEfectosCompleted = validation['efectos-1'] === 'correct' && validation['efectos-2'] === 'correct' && validation['efectos-3'] === 'correct';
  const isProblemaCompleted = validation['problema-1'] === 'correct';
  const isCausasCompleted = validation['causas-1'] === 'correct' && validation['causas-2'] === 'correct' && validation['causas-3'] === 'correct';
  const completedAreasCount = (isEfectosCompleted ? 1 : 0) + (isProblemaCompleted ? 1 : 0) + (isCausasCompleted ? 1 : 0);
  const isChallengeWon = correctCount === 7;

  useEffect(() => {
    if (isChallengeWon) {
      const timer = setTimeout(() => setShowExplanation(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [isChallengeWon]);

  return (
    <div className="dashboard">
      {isChallengeWon && <ConfettiGenerator />}

      <aside className="sidebar">
        <div className="logo-container">
          <span className="logo-icon" role="img" aria-label="tree">🌳</span>
          <h1 className="app-title">PROBLEM TREE</h1>
        </div>
        <div className="jhilda-edition">INVESTIGATOR (Jhilda Edition)</div>

        <div className="class-badge">
          <span role="img" aria-label="class">🎓</span>
          <div>Micro-clase: <span>Investigación Pro</span></div>
        </div>

        <div className="sidebar-actions">
          <button className="btn-secondary" onClick={resetGame}>
            <span role="img" aria-label="reset">🔄</span> Reiniciar Árbol
          </button>
          
          <button 
            className="btn-primary" 
            onClick={() => setShowExplanation(true)}
            disabled={correctCount === 0}
            style={{ 
              opacity: correctCount === 0 ? 0.5 : 1, 
              cursor: correctCount === 0 ? 'not-allowed' : 'pointer',
              background: isChallengeWon ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : undefined,
              boxShadow: isChallengeWon ? '0 4px 15px rgba(16, 185, 129, 0.4)' : undefined
            }}
          >
            <span role="img" aria-label="finish">💡</span> {isChallengeWon ? 'Ver Conclusión' : 'Explicar Metodología'}
          </button>
        </div>

        <section className="card-bank-section">
          <div className="card-bank-title">
            <span>Tarjetas (Arrastra y Suelta)</span>
            <span className="card-count-badge">{bankCards.length}</span>
          </div>
          <div className="card-bank-scroll">
            {bankCards.length === 0 ? (
              <div className="card-bank-empty">
                <span className="card-bank-empty-icon">✓</span>
                <p>¡El banco de tarjetas está vacío!</p>
              </div>
            ) : (
              bankCards.map(card => (
                <div
                  key={card.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, card.id, 'bank')}
                  onDragEnd={handleDragEnd}
                  className={`draggable-card type-${card.type} ${dragState.cardId === card.id ? 'dragging' : ''}`}
                >
                  <div className="card-header-meta">
                    <span>{card.type === 'causas' ? 'CAUSA' : card.type === 'problema' ? 'PROBLEMA' : 'EFECTO'}</span>
                    <span>≡</span>
                  </div>
                  <p className="card-text">{card.text}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.3' }}>{card.details}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </aside>

      <main className="canvas-container">
        <header className="canvas-header">
          <h2 className="canvas-title">
            <span role="img" aria-label="simulator">🎮</span> PROBLEM TREE SIMULATOR
          </h2>
          <div className="progress-container">
            <div className="progress-text">
              Progreso: <span>{completedAreasCount}/3 Áreas</span> ({correctCount}/7 correctas)
            </div>
            <div className="progress-track">
              <div className="progress-bar" style={{ width: `${(correctCount / 7) * 100}%` }} />
            </div>
          </div>
        </header>

        {/* CONTENEDOR SUPER MEJORADO DEL ÁRBOL */}
        <div className="tree-canvas-wrapper">
          <section className="tree-canvas">
            
            {/* SVG DE ALTA FIDELIDAD (1200x800 viewBox) */}
            <svg className="tree-svg-bg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet">
              
              <defs>
                <radialGradient id="foliageGrad1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(16, 185, 129, 0.15)" />
                  <stop offset="100%" stopColor="rgba(6, 78, 59, 0.05)" />
                </radialGradient>
                <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1e140d" />
                  <stop offset="50%" stopColor="#3d2a1d" />
                  <stop offset="100%" stopColor="#1e140d" />
                </linearGradient>
                <filter id="glowEfectos" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Cielo suave/Fondo luz */}
              <circle cx="600" cy="400" r="500" fill="radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)" pointerEvents="none" />

              {/* Suelo/Tierra de las raíces (Con curvas orgánicas) */}
              <path d="M 0,650 Q 300,600 600,630 T 1200,600 L 1200,800 L 0,800 Z" fill="#0d1117" />
              <path d="M 0,680 Q 400,620 700,660 T 1200,640 L 1200,800 L 0,800 Z" fill="#090c10" />
              
              {/* Ramas finas de fondo */}
              <path d="M 600,450 Q 550,300 350,150" fill="none" stroke="#1f150e" strokeWidth="12" strokeLinecap="round" />
              <path d="M 600,450 Q 700,280 850,180" fill="none" stroke="#1f150e" strokeWidth="12" strokeLinecap="round" />

              {/* Follaje (Hojas y arbustos) */}
              {/* Arbustos Traseros */}
              <circle cx="350" cy="220" r="180" fill="url(#foliageGrad1)" />
              <circle cx="850" cy="220" r="180" fill="url(#foliageGrad1)" />
              <circle cx="600" cy="180" r="220" fill="url(#foliageGrad1)" />
              
              {/* Arbustos Delanteros */}
              <circle cx="280" cy="300" r="120" fill="rgba(16, 185, 129, 0.08)" />
              <circle cx="920" cy="300" r="120" fill="rgba(16, 185, 129, 0.08)" />
              <circle cx="600" cy="250" r="150" fill="rgba(16, 185, 129, 0.06)" />

              {/* Tronco Central Súper Detallado */}
              <path d="M 540,650 C 530,550 540,480 600,420 C 660,480 670,550 660,650 Z" fill="url(#trunkGrad)" />
              
              {/* Ramas Principales Delanteras */}
              <path d="M 590,430 C 550,350 400,320 280,260" fill="none" stroke="url(#trunkGrad)" strokeWidth="24" strokeLinecap="round" />
              <path d="M 600,420 L 600,200" fill="none" stroke="url(#trunkGrad)" strokeWidth="26" strokeLinecap="round" />
              <path d="M 610,430 C 650,350 800,320 920,260" fill="none" stroke="url(#trunkGrad)" strokeWidth="24" strokeLinecap="round" />

              {/* Raíces Principales (Llegan a los dropzones inferiores) */}
              <path d="M 550,620 C 500,680 400,690 300,710" fill="none" stroke="#251911" strokeWidth="20" strokeLinecap="round" />
              <path d="M 600,630 L 600,750" fill="none" stroke="#1d140e" strokeWidth="22" strokeLinecap="round" />
              <path d="M 650,620 C 700,680 800,690 900,710" fill="none" stroke="#1d140e" strokeWidth="20" strokeLinecap="round" />

              {/* === LÍNEAS DE FLUJO DE ENERGÍA GAMIFICADA === */}
              {/* Tronco */}
              <path 
                d="M 600,640 C 580,550 580,480 600,420" 
                fill="none" 
                stroke="var(--color-problema)" 
                strokeWidth={isProblemaCompleted ? "8" : "4"} 
                strokeLinecap="round" 
                opacity={isProblemaCompleted ? "1" : "0.3"} 
                className={`tree-branch-line ${isProblemaCompleted ? 'active' : ''}`}
                filter={isProblemaCompleted ? "url(#glowEfectos)" : ""}
              />

              {/* Hacia Efectos */}
              <path 
                d="M 590,430 C 550,350 400,320 280,260" 
                fill="none" stroke="var(--color-efectos)" 
                strokeWidth={validation['efectos-1'] === 'correct' ? "8" : "4"} 
                strokeLinecap="round" 
                opacity={validation['efectos-1'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['efectos-1'] === 'correct' ? 'active' : ''}`}
              />
              <path 
                d="M 600,420 L 600,200" 
                fill="none" stroke="var(--color-efectos)" 
                strokeWidth={validation['efectos-2'] === 'correct' ? "8" : "4"} 
                strokeLinecap="round" 
                opacity={validation['efectos-2'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['efectos-2'] === 'correct' ? 'active' : ''}`}
              />
              <path 
                d="M 610,430 C 650,350 800,320 920,260" 
                fill="none" stroke="var(--color-efectos)" 
                strokeWidth={validation['efectos-3'] === 'correct' ? "8" : "4"} 
                strokeLinecap="round" 
                opacity={validation['efectos-3'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['efectos-3'] === 'correct' ? 'active' : ''}`}
              />

              {/* Desde Raíces (Causas) */}
              <path 
                d="M 550,620 C 500,680 400,690 300,710" 
                fill="none" stroke="var(--color-causas)" 
                strokeWidth={validation['causas-1'] === 'correct' ? "8" : "3"} 
                strokeLinecap="round" 
                opacity={validation['causas-1'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['causas-1'] === 'correct' ? 'active' : ''}`}
              />
              <path 
                d="M 600,630 L 600,750" 
                fill="none" stroke="var(--color-causas)" 
                strokeWidth={validation['causas-2'] === 'correct' ? "8" : "3"} 
                strokeLinecap="round" 
                opacity={validation['causas-2'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['causas-2'] === 'correct' ? 'active' : ''}`}
              />
              <path 
                d="M 650,620 C 700,680 800,690 900,710" 
                fill="none" stroke="var(--color-causas)" 
                strokeWidth={validation['causas-3'] === 'correct' ? "8" : "3"} 
                strokeLinecap="round" 
                opacity={validation['causas-3'] === 'correct' ? "1" : "0.3"} 
                className={`tree-branch-line ${validation['causas-3'] === 'correct' ? 'active' : ''}`}
              />
            </svg>

            {/* OVERLAY DE RANURAS INTERACTIVAS (Posiciones % estricto) */}
            <div className="tree-overlay">
              {Object.entries(SLOT_DEFINITIONS).map(([slotId, slotData]) => (
                <div 
                  key={slotId}
                  className={`dropzone-container zone-${slotData.targetType}`}
                  style={{ left: slotData.x, top: slotData.y }}
                >
                  <div className={`dropzone-label label-${slotData.targetType}`}>
                    {slotData.label}
                  </div>
                  
                  <div 
                    onDragOver={(e) => handleDragOver(e, slotId)}
                    onDragLeave={(e) => handleDragLeave(e, slotId)}
                    onDrop={(e) => handleDrop(e, slotId)}
                    className={`dropzone-box theme-${slotData.targetType} ${dragOverSlotId === slotId ? 'drag-over' : ''}`}
                  >
                    {slots[slotId] ? (
                      <div 
                        className={`placed-card state-${validation[slotId]}`}
                        onClick={() => handleCardClick(slotId)}
                      >
                        {validation[slotId] && (
                          <span className={`status-indicator ${validation[slotId]}`}>
                            {validation[slotId] === 'correct' ? '✓' : '✗'}
                          </span>
                        )}
                        <p className="card-text">{slots[slotId].text}</p>
                        <span className="card-remove-hint">Haz clic para quitar</span>
                      </div>
                    ) : (
                      <div className="dropzone-placeholder">
                        <span className="dropzone-placeholder-icon">
                          {slotData.targetType === 'efectos' ? '🍃' : slotData.targetType === 'problema' ? '🪵' : '🌱'}
                        </span>
                        <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>Soltar Aquí</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </section>
        </div>
      </main>

      {/* MODAL METODOLÓGICO */}
      {showExplanation && (
        <div className="modal-overlay">
          <div className="modal-content animate-slideUp">
            
            <header className="modal-header">
              <h2 className="modal-title">
                <span role="img" aria-label="microscope">🔬</span> Diagnóstico de Investigación
              </h2>
              <button className="modal-close-btn" onClick={() => setShowExplanation(false)}>&times;</button>
            </header>

            <div className="modal-body">
              {isChallengeWon && (
                <div className="celebration-banner">
                  <span className="celebration-icon">🏆</span>
                  <h3>¡Árbol Estructurado con Éxito!</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Has dominado el análisis lógico-causal del caso de estudio.</p>
                </div>
              )}

              <div className="explanation-tree">
                <div className="explanation-node node-efectos">
                  <h4 className="node-title efectos"><span>🍃</span> EFECTOS (Las Ramas)</h4>
                  <p className="node-desc">Son los <strong>síntomas visibles</strong> y las consecuencias del problema. Tratar de resolver solo esto (ej: borrar comentarios) es inútil si no atacamos la raíz.</p>
                  <ul className="node-items-list">
                    {INITIAL_CARDS.filter(c => c.type === 'efectos').map(c => (
                      <li key={c.id} className="node-item">
                        <span className="node-item-bullet">✦</span>
                        <div><strong>{c.text}:</strong> {c.details}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="explanation-node node-problema">
                  <h4 className="node-title problema"><span>🪵</span> PROBLEMA CENTRAL (El Tronco)</h4>
                  <p className="node-desc">Es el <strong>conflicto medular</strong>. El punto focal de la investigación que conecta el origen del fallo con el daño observable.</p>
                  <ul className="node-items-list">
                    {INITIAL_CARDS.filter(c => c.type === 'problema').map(c => (
                      <li key={c.id} className="node-item">
                        <span className="node-item-bullet">✦</span>
                        <div><strong>{c.text}:</strong> {c.details}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="explanation-node node-causas">
                  <h4 className="node-title causas"><span>🌱</span> CAUSAS (Las Raíces)</h4>
                  <p className="node-desc">Son los <strong>factores de origen</strong> técnicos, operativos o estructurales. En investigación científica, tu objetivo principal es intervenir y resolver estas raíces.</p>
                  <ul className="node-items-list">
                    {INITIAL_CARDS.filter(c => c.type === 'causas').map(c => (
                      <li key={c.id} className="node-item">
                        <span className="node-item-bullet">✦</span>
                        <div><strong>{c.text}:</strong> {c.details}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <footer className="modal-footer">
              <button className="btn-secondary" onClick={resetGame}>
                <span role="img" aria-label="reset">🔄</span> Reiniciar Todo
              </button>
              <button className="btn-primary" onClick={() => setShowExplanation(false)}>
                Continuar
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
