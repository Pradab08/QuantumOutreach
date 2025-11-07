import React, { useMemo, useState } from 'react';
import './Card.css';

// Simple 3-qubit repetition code for bit-flip errors
export default function QuantumErrorCorrection({ onPointsEarned, isUnlocked }) {
  const [logicalBit, setLogicalBit] = useState(0);
  const [noisePattern, setNoisePattern] = useState([0, 0, 0]); // 1 = flip
  const [encoded, setEncoded] = useState([0, 0, 0]);
  const [received, setReceived] = useState([0, 0, 0]);
  const [decoded, setDecoded] = useState(null);
  const [syndrome, setSyndrome] = useState([0, 0, 0]); // pairwise checks

  const flips = useMemo(() => noisePattern.reduce((a, b) => a + b, 0), [noisePattern]);

  const encode = () => {
    if (!isUnlocked) return;
    const v = logicalBit;
    const codeword = [v, v, v];
    setEncoded(codeword);
    // apply noise
    const afterNoise = codeword.map((b, i) => (noisePattern[i] ? 1 - b : b));
    setReceived(afterNoise);

    // syndrome: compare pairs (0^1, 1^2, 0^2)
    const s01 = afterNoise[0] ^ afterNoise[1];
    const s12 = afterNoise[1] ^ afterNoise[2];
    const s02 = afterNoise[0] ^ afterNoise[2];
    setSyndrome([s01, s12, s02]);

    // majority vote decoding
    const ones = afterNoise.filter((b) => b === 1).length;
    const decodedBit = ones >= 2 ? 1 : 0;
    setDecoded(decodedBit);

    const success = decodedBit === logicalBit;
    onPointsEarned(success ? 25 : 5);
  };

  const toggleFlip = (idx) => {
    const next = [...noisePattern];
    next[idx] = next[idx] ? 0 : 1;
    setNoisePattern(next);
  };

  const reset = () => {
    setEncoded([0, 0, 0]);
    setReceived([0, 0, 0]);
    setDecoded(null);
    setSyndrome([0, 0, 0]);
  };

  if (!isUnlocked) {
    return (
      <div className="card locked-card">
        <div className="card-header">
          <div className="header-left">
            <span className="card-icon">🔒</span>
            <div>
              <h2>Quantum Error Correction</h2>
              <p className="card-subtitle">Unlock at 500 points</p>
            </div>
          </div>
        </div>
        <div className="card-content">
          <div className="unlock-message">
            <p>🎯 Reach 500 points to unlock!</p>
            <p className="unlock-hint">Protect fragile quantum information from errors</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card teleport-card">
      <div className="card-header">
        <div className="header-left">
          <span className="card-icon">🛡️</span>
          <div>
            <h2>Quantum Error Correction</h2>
            <p className="card-subtitle">3-qubit repetition (bit-flip)</p>
          </div>
        </div>
        <div className="xp-badge">+25 XP per correct decode</div>
      </div>

      <div className="card-content">
        <div className="science-box">
          <div className="science-header">
            <span className="science-icon">🔬</span>
            <strong>Fight Noise with Redundancy</strong>
          </div>
          <p>
            Encode a logical bit across three physical qubits. With majority voting, any
            single bit-flip error is corrected on decode. Multiple flips can overwhelm the code.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">💾</div>
            <div className="stat-value">{logicalBit}</div>
            <div className="stat-label">Logical Bit</div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-icon">🔁</div>
            <div className="stat-value">{flips}</div>
            <div className="stat-label">Bit Flips</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{decoded === null ? '-' : decoded}</div>
            <div className="stat-label">Decoded</div>
          </div>
        </div>

        <div className="observer-control">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="secondary-btn" onClick={() => setLogicalBit(0)}>Set Logical 0</button>
            <button className="secondary-btn" onClick={() => setLogicalBit(1)}>Set Logical 1</button>
          </div>
          <div style={{ marginTop: '12px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[0, 1, 2].map((i) => (
              <button key={i} className="secondary-btn" onClick={() => toggleFlip(i)}>
                {noisePattern[i] ? `Qubit ${i + 1}: Flip ON` : `Qubit ${i + 1}: Flip OFF`}
              </button>
            ))}
          </div>
        </div>

        <div className="experiment-area" style={{ flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <QubitBox label="Encoded" values={encoded} />
            <QubitBox label="After Noise" values={received} />
          </div>
          <div style={{ marginTop: '16px', width: '100%' }}>
            <SyndromeView syndrome={syndrome} />
          </div>
        </div>

        <div className="button-group">
          <button className="primary-btn" onClick={encode}>🚀 Encode + Transmit</button>
          <button className="secondary-btn" onClick={reset}>🔄 Reset</button>
        </div>

        {decoded !== null && (
          <div className={`result-banner ${decoded === logicalBit ? 'success' : 'failure'}`}>
            <span className="result-icon">{decoded === logicalBit ? '🎉' : '⚠️'}</span>
            <p>
              {decoded === logicalBit
                ? 'Decoded correctly! Single flips are corrected by majority voting.'
                : 'Too many flips! This simple code cannot correct multiple simultaneous errors.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function QubitBox({ label, values }) {
  return (
    <div className="station" style={{ minWidth: '220px' }}>
      <div className="station-label">{label}</div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {values.map((v, i) => (
          <div key={i} className="qubit" style={{ fontSize: '40px' }}>{v}</div>
        ))}
      </div>
    </div>
  );
}

function SyndromeView({ syndrome }) {
  return (
    <div className="progress-section">
      <p className="progress-label">Syndrome Checks (pairwise parity)</p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <Badge ok={!syndrome[0]} text={'q1 ⊕ q2'} />
        <Badge ok={!syndrome[1]} text={'q2 ⊕ q3'} />
        <Badge ok={!syndrome[2]} text={'q1 ⊕ q3'} />
      </div>
    </div>
  );
}

function Badge({ ok, text }) {
  const className = ok ? 'prediction-result correct' : 'prediction-result wrong';
  return <div className={className}>{text}: {ok ? 'OK' : 'Mismatch'}</div>;
}


