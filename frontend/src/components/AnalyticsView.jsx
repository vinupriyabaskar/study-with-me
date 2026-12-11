import { findTopicInfo } from '../data/initialData';

export default function AnalyticsView({ subjects, blocks }) {
  return (
    <div className="analytics-grid">
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>⏱️ Planned vs. Actual Time (Today)</h2>
            <p className="panel-sub">Compare scheduled minutes against actual logged focus time</p>
          </div>
        </div>
        <div className="pva-list">
          {blocks.map((b) => {
            const info = findTopicInfo(subjects, b.topicId);
            const title = info ? `${info.subject.name}: ${info.topic.title}` : 'Free Study';
            const diff = b.actualMinutes - b.plannedMinutes;
            let badgeClass = 'variance-on';
            let badgeText = 'On Plan';
            if (diff > 0) {
              badgeClass = 'variance-over';
              badgeText = `+${diff}m`;
            } else if (diff < 0) {
              badgeClass = 'variance-under';
              badgeText = `${diff}m`;
            }
            const pct = b.plannedMinutes ? Math.min(100, Math.round((b.actualMinutes / b.plannedMinutes) * 100)) : 0;

            return (
              <div className="pva-row" key={b.id}>
                <div className="pva-top">
                  <strong>{title}</strong>
                  <span className={`variance-badge ${badgeClass}`}>{badgeText}</span>
                </div>
                <div className="panel-sub" style={{ marginBottom: 8 }}>
                  Planned: {b.plannedMinutes}m • Actual: {b.actualMinutes}m
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>📚 Syllabus Coverage by Subject</h2>
            <p className="panel-sub">Track completion and revision needs across all subjects</p>
          </div>
        </div>
        <div className="coverage-list">
          {subjects.map((s) => {
            const total = s.topics.length;
            const completed = s.topics.filter((t) => t.status === 'Completed').length;
            const revision = s.topics.filter((t) => t.status === 'Needs Revision').length;
            const pct = total ? Math.round((completed / total) * 100) : 0;

            return (
              <div className="coverage-row" key={s.id}>
                <div className="coverage-top">
                  <strong>{s.name}</strong>
                  <span><strong>{pct}%</strong> ({completed}/{total})</span>
                </div>
                <div className="progress-track" style={{ marginBottom: 8 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: s.color }} />
                </div>
                <div className="panel-sub">
                  {revision > 0 ? `${revision} topic(s) marked for revision` : 'No pending revisions'}
                  {s.targetDate ? ` • Target: ${s.targetDate}` : ''}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
