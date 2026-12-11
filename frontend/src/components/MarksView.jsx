export default function MarksView({ subjects, marks, onOpenAddMark, onDeleteMark }) {
  const sorted = [...marks].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>📝 Exam Marks Tracker</h2>
          <p className="panel-sub">Record and track your scores for every exam or test you attended</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenAddMark}>+ 📝 Add Exam Mark</button>
      </div>

      <div className="table-wrap">
        <table className="marks-table">
          <thead>
            <tr>
              <th>📅 Date</th>
              <th>📘 Subject</th>
              <th>📝 Exam / Test Name</th>
              <th>🎯 Marks Obtained</th>
              <th>📊 Percentage</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan="6" className="panel-sub">
                  No exam marks logged yet. Click "+ 📝 Add Exam Mark" to record your first score!
                </td>
              </tr>
            ) : (
              sorted.map((m) => {
                const sub = subjects.find((s) => s.id === m.subjectId);
                const subName = sub ? sub.name : 'General';
                const subColor = sub ? sub.color : '#4f46e5';
                const pct = Math.round((m.scored / m.total) * 100);
                let scoreClass = 'score-high';
                if (pct < 50) scoreClass = 'score-low';
                else if (pct < 75) scoreClass = 'score-mid';

                return (
                  <tr key={m.id}>
                    <td>{m.date}</td>
                    <td>
                      <span
                        className="color-dot"
                        style={{ background: subColor, display: 'inline-block', marginRight: 6 }}
                      />
                      {subName}
                    </td>
                    <td><strong>{m.examName}</strong></td>
                    <td>{m.scored} / {m.total}</td>
                    <td><span className={`score-pill ${scoreClass}`}>{pct}%</span></td>
                    <td>
                      <button className="btn btn-sm btn-ghost" onClick={() => onDeleteMark(m.id)} title="Delete mark">
                        🗑️
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
