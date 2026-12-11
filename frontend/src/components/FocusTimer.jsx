import { useState, useEffect, useRef } from 'react';
import { findTopicInfo } from '../data/initialData';

const PRESETS = [
  { label: '25 / 5', study: 25, breakMin: 5 },
  { label: '50 / 10', study: 50, breakMin: 10 },
  { label: '45 / 15', study: 45, breakMin: 15 },
];

export default function FocusTimer({
  subjects,
  blocks,
  activeBlockId,
  onLogStudyMinutes,
  onBreakCompleted,
  onCompleteBlock,
  onShowToast,
}) {
  const [mode, setMode] = useState('study');
  const [studyMinutes, setStudyMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [demoSpeed, setDemoSpeed] = useState(false);
  const [activePreset, setActivePreset] = useState('25 / 5');
  const [customStudy, setCustomStudy] = useState(30);
  const [customBreak, setCustomBreak] = useState(5);

  const elapsedRef = useRef(0);
  const activeBlock = blocks.find((b) => b.id === activeBlockId);
  const info = activeBlock ? findTopicInfo(subjects, activeBlock.topicId) : null;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const step = demoSpeed ? 60 : 1;
      setRemainingSeconds((prev) => {
        const next = Math.max(0, prev - step);
        if (mode === 'study') {
          elapsedRef.current += step;
          if (elapsedRef.current >= 60) {
            const mins = Math.floor(elapsedRef.current / 60);
            elapsedRef.current %= 60;
            onLogStudyMinutes(activeBlockId, mins);
          }
        }
        if (next === 0) {
          setRunning(false);
          if (mode === 'study') {
            onShowToast('Study session complete! Switching to Break Mode.');
            setMode('break');
            return breakMinutes * 60;
          } else {
            onBreakCompleted(breakMinutes);
            onShowToast('Break finished! Ready for your next study block.');
            setMode('study');
            return studyMinutes * 60;
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, demoSpeed, mode, studyMinutes, breakMinutes, activeBlockId, onLogStudyMinutes, onBreakCompleted, onShowToast]);

  const selectPreset = (preset) => {
    setRunning(false);
    setActivePreset(preset.label);
    setStudyMinutes(preset.study);
    setBreakMinutes(preset.breakMin);
    setRemainingSeconds((mode === 'study' ? preset.study : preset.breakMin) * 60);
  };

  const applyCustom = () => {
    const s = Math.max(1, Number(customStudy) || 25);
    const b = Math.max(1, Number(customBreak) || 5);
    setRunning(false);
    setStudyMinutes(s);
    setBreakMinutes(b);
    setRemainingSeconds((mode === 'study' ? s : b) * 60);
    onShowToast(`Custom timer set: ${s}m study / ${b}m break`);
  };

  const switchMode = () => {
    setRunning(false);
    const nextMode = mode === 'study' ? 'break' : 'study';
    setMode(nextMode);
    setRemainingSeconds((nextMode === 'study' ? studyMinutes : breakMinutes) * 60);
  };

  const resetTimer = () => {
    setRunning(false);
    setRemainingSeconds((mode === 'study' ? studyMinutes : breakMinutes) * 60);
  };

  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  return (
    <div className="panel timer-panel">
      <div className="panel-header">
        <h2>⏳ Focus & Break Timer</h2>
        <span className={`mode-pill ${mode}`}>
          {mode === 'study' ? '📚 Study Mode' : '☕ Break Mode'}
        </span>
      </div>

      <div className="active-session-box">
        <span className="active-label">Linked Session:</span>
        <strong>
          {info
            ? `${info.subject.name} — ${info.topic.title} (${activeBlock.startTime})`
            : 'No block selected (Free Study)'}
        </strong>
      </div>

      <div className="timer-display-wrap">
        <div className={`timer-ring ${mode === 'break' ? 'break-mode' : ''}`}>
          <div className="timer-clock">{mins}:{secs}</div>
          <div className="timer-status-text">
            {mode === 'study'
              ? running ? 'Focusing...' : 'Ready to focus'
              : running ? 'Recharging...' : 'Break ready'}
          </div>
        </div>
      </div>

      <div className="timer-presets" role="group" aria-label="Timer presets">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            className={`preset-btn ${activePreset === p.label ? 'active' : ''}`}
            onClick={() => selectPreset(p)}
          >
            {p.label}
          </button>
        ))}
        <button
          className={`preset-btn ${activePreset === 'Custom' ? 'active' : ''}`}
          onClick={() => setActivePreset('Custom')}
        >
          Custom
        </button>
      </div>

      {activePreset === 'Custom' && (
        <div className="custom-timer-inputs">
          <label>
            Study (min)
            <input type="number" min="1" max="180" value={customStudy} onChange={(e) => setCustomStudy(e.target.value)} />
          </label>
          <label>
            Break (min)
            <input type="number" min="1" max="60" value={customBreak} onChange={(e) => setCustomBreak(e.target.value)} />
          </label>
          <button className="btn btn-sm btn-secondary" onClick={applyCustom}>Apply</button>
        </div>
      )}

      <div className="timer-controls">
        <button className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
          {running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="btn btn-secondary" onClick={resetTimer}>↺ Reset</button>
        <button className="btn btn-outline" onClick={switchMode}>
          {mode === 'study' ? '☕ Switch to Break' : '📚 Back to Study'}
        </button>
      </div>

      <div className="timer-quick-actions">
        <button
          className="btn btn-sm btn-success"
          onClick={() => {
            setRunning(false);
            onCompleteBlock(activeBlockId);
          }}
        >
          ✓ Log & Complete Block
        </button>
        <label className="fast-forward-toggle" title="Speeds up timer 60x for quick testing">
          <input type="checkbox" checked={demoSpeed} onChange={(e) => setDemoSpeed(e.target.checked)} />
          <span>⚡ 60x Demo Speed</span>
        </label>
      </div>
    </div>
  );
}
