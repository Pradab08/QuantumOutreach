import React, { useEffect, useRef, useState } from 'react';
import './Card.css';

export default function QuantumRandomWalk({ onPointsEarned, isUnlocked }) {
  const canvasRef = useRef(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stepCount, setStepCount] = useState(0);
  const [positionCounts, setPositionCounts] = useState({});
  const [decoherence, setDecoherence] = useState(0.0); // 0 = pure quantum, 1 = classical
  const [walkerCount, setWalkerCount] = useState(1);

  useEffect(() => {
    if (!isUnlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    draw(ctx, canvas.width, canvas.height);
  }, [positionCounts, stepCount, decoherence, isUnlocked]);

  const draw = (ctx, width, height) => {
    ctx.clearRect(0, 0, width, height);
    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#eef2ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Axis
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, height / 2);
    ctx.lineTo(width - 20, height / 2);
    ctx.stroke();

    // Title
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Quantum Random Walk (1D) — Spread vs Decoherence', width / 2, 28);

    // Distribution bars
    const centerX = Math.floor(width / 2);
    const maxAbsPos = 40; // visible range
    const barWidth = Math.max(2, Math.floor((width - 100) / (maxAbsPos * 2 + 1)));
    const maxCount = Math.max(1, ...Object.values(positionCounts));
    for (let p = -maxAbsPos; p <= maxAbsPos; p++) {
      const count = positionCounts[p] || 0;
      const x = centerX + p * barWidth;
      const h = (count / maxCount) * (height / 2 - 70);
      const color = decoherence < 0.5 ? 'rgba(102, 126, 234, 0.9)' : 'rgba(234, 179, 8, 0.9)';
      ctx.fillStyle = color;
      ctx.fillRect(x, height / 2 - h, barWidth - 1, h);
    }

    // Labels
    ctx.fillStyle = '#475569';
    ctx.font = '12px Arial';
    ctx.fillText(`Steps: ${stepCount}`, 70, 22);
    ctx.fillText(`Decoherence: ${(decoherence * 100).toFixed(0)}%`, width - 120, 22);
  };

  const runWalk = () => {
    if (!isUnlocked || isRunning) return;
    setIsRunning(true);
    const steps = 20;
    const delay = 120;
    const newCounts = { ...positionCounts };

    // Simulate multiple walkers per run
    const simulateOne = () => {
      let amplitudeLeft = { 0: 1 }; // position -> complex amplitude (use real-only proxy)
      let amplitudeRight = {}; // track coin states; simplified amplitudes as numbers

      for (let s = 0; s < steps; s++) {
        // Hadamard-like coin
        const nextLeft = {};
        const nextRight = {};
        const positions = new Set([
          ...Object.keys(amplitudeLeft).map(Number),
          ...Object.keys(amplitudeRight).map(Number),
        ]);

        positions.forEach((pos) => {
          const aL = amplitudeLeft[pos] || 0;
          const aR = amplitudeRight[pos] || 0;
          // Coin operation (H): |L> -> (|L>+|R>)/√2, |R> -> (|L>-|R>)/√2
          const outL = (aL + aR) / Math.SQRT2;
          const outR = (aL - aR) / Math.SQRT2;

          // Shift: L moves left, R moves right
          nextLeft[pos - 1] = (nextLeft[pos - 1] || 0) + outL;
          nextRight[pos + 1] = (nextRight[pos + 1] || 0) + outR;
        });

        // Apply partial decoherence toward classical walk
        if (decoherence > 0) {
          Object.keys(nextLeft).forEach((k) => {
            nextLeft[k] *= 1 - decoherence;
          });
          Object.keys(nextRight).forEach((k) => {
            nextRight[k] *= 1 - decoherence;
          });
        }

        amplitudeLeft = nextLeft;
        amplitudeRight = nextRight;
      }

      // Measurement: probability from squared amplitude magnitudes
      const probability = {};
      const allPos = new Set([
        ...Object.keys(amplitudeLeft).map(Number),
        ...Object.keys(amplitudeRight).map(Number),
      ]);
      let norm = 0;
      allPos.forEach((p) => {
        const amp = (amplitudeLeft[p] || 0) + (amplitudeRight[p] || 0);
        const prob = amp * amp; // real-only proxy; good enough for visualization
        probability[p] = prob;
        norm += prob;
      });
      if (norm === 0) norm = 1;
      // sample one position
      const r = Math.random() * norm;
      let acc = 0;
      let measured = 0;
      const keys = Object.keys(probability).map(Number).sort((a, b) => a - b);
      for (const k of keys) {
        acc += probability[k];
        if (r <= acc) { measured = k; break; }
      }
      newCounts[measured] = (newCounts[measured] || 0) + 1;
    };

    let i = 0;
    const total = Math.max(1, walkerCount) * 10;
    const timer = setInterval(() => {
      simulateOne();
      i += 1;
      setPositionCounts({ ...newCounts });
      setStepCount((prev) => prev + 1);
      onPointsEarned(2);
      if (i >= total) {
        clearInterval(timer);
        setIsRunning(false);
      }
    }, delay);
  };

  const clear = () => {
    setPositionCounts({});
    setStepCount(0);
  };

  if (!isUnlocked) {
    return (
      <div className="card locked-card">
        <div className="card-header">
          <div className="header-left">
            <span className="card-icon">🔒</span>
            <div>
              <h2>Quantum Random Walk</h2>
              <p className="card-subtitle">Unlock at 100 points</p>
            </div>
          </div>
        </div>
        <div className="card-content">
          <div className="unlock-message">
            <p>🎯 Reach 100 points to unlock!</p>
            <p className="unlock-hint">Practice earlier experiments to explore quantum spreading</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card experiment-card">
      <div className="card-header">
        <div className="header-left">
          <span className="card-icon">🚶‍♂️</span>
          <div>
            <h2>Quantum Random Walk</h2>
            <p className="card-subtitle">Interference-driven spreading</p>
          </div>
        </div>
        <div className="xp-badge">+2 XP per step</div>
      </div>

      <div className="card-content">
        <div className="science-box">
          <div className="science-header">
            <span className="science-icon">🔬</span>
            <strong>Quantum vs Classical Spreading</strong>
          </div>
          <p>
            Unlike classical random walks, quantum walks spread quadratically faster due to
            interference between paths. Adjust decoherence to see the walk morph toward
            classical behavior.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-value">{stepCount}</div>
            <div className="stat-label">Steps</div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-icon">🌫️</div>
            <div className="stat-value">{Math.round(decoherence * 100)}%</div>
            <div className="stat-label">Decoherence</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🧑‍🤝‍🧑</div>
            <div className="stat-value">{walkerCount}</div>
            <div className="stat-label">Walkers</div>
          </div>
        </div>

        <div className="observer-control">
          <label className="toggle-label">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={decoherence}
              onChange={(e) => setDecoherence(parseFloat(e.target.value))}
            />
            <span className="toggle-text">Adjust decoherence (0 = quantum, 1 = classical)</span>
          </label>
          <div style={{ marginTop: '12px' }}>
            <label className="toggle-label">
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={walkerCount}
                onChange={(e) => setWalkerCount(parseInt(e.target.value))}
              />
              <span className="toggle-text">Walkers per run</span>
            </label>
          </div>
        </div>

        <canvas ref={canvasRef} width={700} height={350} className="experiment-canvas" />

        <div className="button-group">
          <button className="primary-btn" onClick={runWalk} disabled={isRunning}>
            {isRunning ? '⚡ Walking...' : '🚶 Run 10× Walkers'}
          </button>
          <button className="secondary-btn" onClick={clear}>🔄 Clear</button>
        </div>

        <div className="insight-box">
          <div className="insight-icon">💡</div>
          <div className="insight-content">
            <strong>Try this:</strong>
            <p>Run the walk at 0% decoherence, then at 100%, and compare the distribution width.</p>
          </div>
        </div>
      </div>
    </div>
  );
}


