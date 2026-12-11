import { findTopicInfo, formatMinutes } from '../data/initialData';
import FocusTimer from './FocusTimer';

export default function TodayView({
  state,
  activeBlockId,
  onSelectBlock,
  onRolloverBlock,
  onLogStudyMinutes,
  onBreakCompleted,
  onCompleteBlock,
  onShowToast,
}) {
  const totalPlanned = state.blocks.reduce((sum, b) => sum + b.plannedMinutes, 0);
  const totalActual = state.blocks.reduce((sum, b) => sum + b.actualMinutes, 0);
  const completedBlocks = state.blocks.filter((b) => b.status === 'completed');
  const uniqueTopics = new Set(completedBlocks.map((b) => b.topicId));

  const diff = totalActual - totalPlanned;
  let diffText = 'Exact match with plan';
  if (diff > 0) diffText = `+${formatMinutes(diff)} over planned`;
  else if (diff < 0) diffText = `${formatMinutes(Math.abs(diff))} remaining vs. plan`;

  const goalPct = Math.min(100, Math.round((totalActual / state.dailyGoalMinutes) * 100));
  const avgPct = state.marks.length
    ? Math.round(state.marks.reduce((sum, m) => sum + (m.scored / m.total) * 100, 0) / state.marks.length)
    : 0;

  const sortedBlocks = [...state.blocks].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const remaining = sortedBlocks.filter((b) => b.status !== 'completed').length;

  return (
    <>
      <div className="summary-grid" aria-label="Quick Daily Summary">
        <div className="stat-card">
          <div className="stat-label">⏱️ Actual vs. Planned</div>
          <div className="stat-value">{formatMinutes(totalActual)} / {formatMinutes(totalPlanned)}</div>
          <div className="stat-sub">{diffText}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">✅ Topics Covered Today</div>
          <div className="stat-value">{uniqueTopics.size}</div>
          <div className="stat-sub">{completedBlocks.length} of {state.blocks.length} blocks completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">☕ Breaks Taken</div>
          <div className="stat-value">{state.breaksCount}</div>
          <div className="stat-sub">{state.breakMinutes}m total break time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">🎯 Daily Study Goal</div>
          <div className="stat-value">{goalPct}%</div>
          <div className="progress-track compact">
            <div className="progress-fill accent" style={{ width: `${goalPct}%` }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">📝 Avg Exam Score</div>
          <div className="stat-value">{avgPct}%</div>
          <div className="stat-sub">{state.marks.length} exam(s) logged</div>
        </div>
      </div>

      <div className="today-layout">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>🗓️ Time-Blocked Schedule</h2>
              <p className="panel-sub">Click "▶ Focus" on any block to run the study timer</p>
            </div>
            <span className="badge">{remaining} remaining</span>
          </div>

          <div className="schedule-list">
            {sortedBlocks.length === 0 ? (
              <p className="panel-sub">No study blocks scheduled for today. Click "+ ⏱️ Add Study Block" to plan your day.</p>
            ) : (
              sortedBlocks.map((block) => {
                const info = findTopicInfo(state.subjects, block.topicId);
                const subjectName = info ? info.subject.name : 'General';
                const topicTitle = info ? info.topic.title : 'Free Study';
                const color = info ? info.subject.color : '#4f46e5';
                const isActive = activeBlockId === block.id;
                const isDone = block.status === 'completed';

                return (
                  <div
                    key={block.id}
                    className={`block-card ${isActive ? 'active-block' : ''} ${isDone ? 'completed-block' : ''}`}
                    style={{ borderLeftColor: color }}
                  >
                    <div>
                      <div className="block-meta">
                        <strong>{block.startTime}</strong>
                        <span>•</span>
                        <span>{subjectName}</span>
                        <span>•</span>
                        <span>Planned: {block.plannedMinutes}m</span>
                      </div>
                      <div className="block-title">{topicTitle}</div>
                      <div className="block-actual">
                        Actual logged: <strong>{block.actualMinutes}m</strong>
                        {isDone ? ' • ✓ Completed' : ''}
                      </div>
                    </div>
                    <div className="block-actions">
                      {!isDone ? (
                        <>
                          <button
                            className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => onSelectBlock(block.id)}
                          >
                            {isActive ? 'Selected' : '▶ Focus'}
                          </button>
                          <button
                            className="btn btn-sm btn-ghost"
                            title="Move to tomorrow"
                            onClick={() => onRolloverBlock(block.id)}
                          >
                            ↪ Tomorrow
                          </button>
                        </>
                      ) : (
                        <span className="badge">Done</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <FocusTimer
          subjects={state.subjects}
          blocks={state.blocks}
          activeBlockId={activeBlockId}
          onLogStudyMinutes={onLogStudyMinutes}
          onBreakCompleted={onBreakCompleted}
          onCompleteBlock={onCompleteBlock}
          onShowToast={onShowToast}
        />
      </div>
    </>
  );
}
