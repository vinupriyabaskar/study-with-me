export default function Sidebar({ currentView, onSelectView, overallPct, completedTopics, totalTopics, onResetDemo }) {
  const navItems = [
    { id: 'today', icon: '⏰', label: 'Today & Timer' },
    { id: 'syllabus', icon: '📖', label: 'Syllabus' },
    { id: 'analytics', icon: '📊', label: 'Planned vs. Actual' },
    { id: 'marks', icon: '📝', label: 'Exam Marks' },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">📚</div>
        <div>
          <div className="brand-name">Study With Me</div>
          <div className="brand-sub">✨ Tracker & Planner</div>
        </div>
      </div>

      <nav className="nav-links" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
            onClick={() => onSelectView(item.id)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-card">
        <div className="sidebar-card-label">📚 Overall Syllabus</div>
        <div className="sidebar-progress-row">
          <strong>{overallPct}%</strong>
          <span>{completedTopics} / {totalTopics} topics</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${overallPct}%` }} />
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="btn btn-ghost btn-sm" onClick={onResetDemo} title="Restore sample data">
          ↺ Reset Demo Data
        </button>
      </div>
    </aside>
  );
}
