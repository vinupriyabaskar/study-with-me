import { useState } from 'react';

const STATUSES = ['Not Started', 'In Progress', 'Needs Revision', 'Completed'];

export default function SyllabusView({ subjects, onUpdateTopicStatus, onOpenAddSubject, onOpenAddTopic }) {
  const [filter, setFilter] = useState('all');

  return (
    <>
      <div className="syllabus-toolbar">
        <div className="filter-pills" role="group" aria-label="Filter topics by status">
          {['all', ...STATUSES].map((st) => (
            <button
              key={st}
              className={`filter-pill ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st === 'all' ? 'All Topics' : st}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={onOpenAddSubject}>+ 📘 Add Subject</button>
      </div>

      <div className="subjects-grid">
        {subjects.map((sub) => {
          const total = sub.topics.length;
          const done = sub.topics.filter((t) => t.status === 'Completed').length;
          const pct = total ? Math.round((done / total) * 100) : 0;

          const filtered = filter === 'all' ? sub.topics : sub.topics.filter((t) => t.status === filter);
          const chapters = {};
          filtered.forEach((t) => {
            if (!chapters[t.chapter]) chapters[t.chapter] = [];
            chapters[t.chapter].push(t);
          });

          return (
            <div className="subject-card" key={sub.id}>
              <div className="subject-header">
                <div>
                  <div className="subject-title-row">
                    <span className="color-dot" style={{ background: sub.color }} />
                    <h3>{sub.name}</h3>
                  </div>
                  <div className="panel-sub">{done} / {total} topics completed ({pct}%)</div>
                </div>
                <button className="btn btn-sm btn-secondary" onClick={() => onOpenAddTopic(sub.id)}>
                  + Topic
                </button>
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%`, background: sub.color }} />
              </div>

              {Object.keys(chapters).length === 0 ? (
                <p className="panel-sub">No topics match "{filter}".</p>
              ) : (
                Object.entries(chapters).map(([chap, topics]) => (
                  <div className="chapter-group" key={chap}>
                    <div className="chapter-title">{chap}</div>
                    {topics.map((t) => (
                      <div className="topic-row" key={t.id}>
                        <div>
                          <div className="topic-name">{t.title}</div>
                          <div className="topic-diff">{t.difficulty}</div>
                        </div>
                        <select
                          className={`status-select status-${t.status.replace(/\s+/g, '-')}`}
                          value={t.status}
                          onChange={(e) => onUpdateTopicStatus(sub.id, t.id, e.target.value)}
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
