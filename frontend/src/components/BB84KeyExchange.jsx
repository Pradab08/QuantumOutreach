import React, { useMemo, useState } from 'react';
import './Card.css';

const BASES = ['+', '×']; // rectilinear and diagonal

export default function BB84KeyExchange({ onPointsEarned, isUnlocked }) {
  const [length, setLength] = useState(12);
  const [aliceBits, setAliceBits] = useState([]);
  const [aliceBases, setAliceBases] = useState([]);
  const [bobBases, setBobBases] = useState([]);
  const [bobResults, setBobResults] = useState([]);
  const [eveActive, setEveActive] = useState(false);
  const [ran, setRan] = useState(false);

  const sifted = useMemo(() => {
    const indices = [];
    for (let i = 0; i < aliceBases.length; i++) {
      if (aliceBases[i] === bobBases[i]) indices.push(i);
    }
    const aliceKey = indices.map((i) => aliceBits[i]);
    const bobKey = indices.map((i) => bobResults[i]);
    return { indices, aliceKey, bobKey };
  }, [aliceBases, bobBases, aliceBits, bobResults]);

  const errorRate = useMemo(() => {
    if (sifted.aliceKey.length === 0) return 0;
    let errs = 0;
    for (let i = 0; i < sifted.aliceKey.length; i++) {
      if (sifted.aliceKey[i] !== sifted.bobKey[i]) errs++;
    }
    return Math.round((errs / sifted.aliceKey.length) * 100);
  }, [sifted]);

  const runProtocol = () => {
    if (!isUnlocked) return;
    setRan(true);
    const aBits = Array.from({ length }, () => (Math.random() < 0.5 ? 0 : 1));
    const aBases = Array.from({ length }, () => BASES[Math.floor(Math.random() * BASES.length)]);
    const bBases = Array.from({ length }, () => BASES[Math.floor(Math.random() * BASES.length)]);

    const bResults = aBits.map((bit, i) => {
      // Eve intercept-resend if active
      let transmittedBit = bit;
      let transmittedBasis = aBases[i];

      if (eveActive) {
        const eveBasis = BASES[Math.floor(Math.random() * BASES.length)];
        // If Eve measures in wrong basis, she randomizes the state
        if (eveBasis !== aBases[i]) {
          transmittedBit = Math.random() < 0.5 ? 0 : 1;
        }
        transmittedBasis = eveBasis; // resend in Eve's basis
      }

      // Bob measures
      if (bBases[i] === transmittedBasis) {
        return transmittedBit;
      } else {
        return Math.random() < 0.5 ? 0 : 1; // wrong basis => random
      }
    });

    setAliceBits(aBits);
    setAliceBases(aBases);
    setBobBases(bBases);
    setBobResults(bResults);

    // Points: successful longer keys and detecting Eve
    const basePoints = Math.max(5, Math.floor(length / 2));
    const detectionBonus = eveActive && errorRate > 15 ? 20 : 0; // elevated QBER indicates eavesdropper
    onPointsEarned(basePoints + detectionBonus);
  };

  const reset = () => {
    setAliceBits([]);
    setAliceBases([]);
    setBobBases([]);
    setBobResults([]);
    setRan(false);
  };

  if (!isUnlocked) {
    return (
      <div className="card locked-card">
        <div className="card-header">
          <div className="header-left">
            <span className="card-icon">🔒</span>
            <div>
              <h2>BB84 Key Exchange</h2>
              <p className="card-subtitle">Unlock at 250 points</p>
            </div>
          </div>
        </div>
        <div className="card-content">
          <div className="unlock-message">
            <p>🎯 Reach 250 points to unlock!</p>
            <p className="unlock-hint">Exchange a secret key with quantum safety</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card quantum-card">
      <div className="card-header">
        <div className="header-left">
          <span className="card-icon">🔑</span>
          <div>
            <h2>BB84 Key Exchange</h2>
            <p className="card-subtitle">Quantum-secure key sifting</p>
          </div>
        </div>
        <div className="xp-badge">+5~+30 XP per run</div>
      </div>

      <div className="card-content">
        <div className="science-box">
          <div className="science-header">
            <span className="science-icon">🔬</span>
            <strong>Detect Eavesdroppers via QBER</strong>
          </div>
          <p>
            Alice encodes random bits in random bases. Bob measures in random bases.
            They keep only positions where their bases match. If an eavesdropper (Eve)
            intercepts and resends, the error rate of sifted bits rises.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">📏</div>
            <div className="stat-value">{length}</div>
            <div className="stat-label">Transmission Length</div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-icon">🧮</div>
            <div className="stat-value">{sifted.aliceKey.length}</div>
            <div className="stat-label">Sifted Bits</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-value">{ran ? `${errorRate}%` : '--'}</div>
            <div className="stat-label">QBER</div>
          </div>
        </div>

        <div className="observer-control">
          <label className="toggle-label">
            <input
              type="range"
              min="8"
              max="40"
              step="1"
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
            />
            <span className="toggle-text">Transmission length</span>
          </label>
          <label className="toggle-label" style={{ marginTop: '10px' }}>
            <input
              type="checkbox"
              checked={eveActive}
              onChange={(e) => setEveActive(e.target.checked)}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-text">Toggle Eve (intercept-resend)</span>
          </label>
        </div>

        {sifted.aliceKey.length > 0 && (
          <div className="progress-section">
            <p className="progress-label">Sifted Key Preview</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><strong>Alice</strong>: {sifted.aliceKey.slice(0, 24).join(' ')}</div>
              <div><strong>Bob</strong>: {sifted.bobKey.slice(0, 24).join(' ')}</div>
            </div>
            <p className="progress-text">Use a subset to estimate QBER and detect Eve.</p>
          </div>
        )}

        <div className="button-group">
          <button className="primary-btn" onClick={runProtocol}>🚀 Run BB84</button>
          <button className="secondary-btn" onClick={reset}>🔄 Reset</button>
        </div>

        <div className="insight-box">
          <div className="insight-icon">💡</div>
          <div className="insight-content">
            <strong>Tip:</strong>
            <p>Eve ON should push QBER near 25% on average for random bases — a clear red flag.</p>
          </div>
        </div>
      </div>
    </div>
  );
}


