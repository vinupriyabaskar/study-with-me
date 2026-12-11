import { useState } from 'react';

export function AddBlockModal({ subjects, onClose, onAdd }) {
  const firstTopicId = subjects[0]?.topics[0]?.id || '';
  const [topicId, setTopicId] = useState(firstTopicId);
  const [startTime, setStartTime] = useState('16:00');
  const [plannedMinutes, setPlannedMinutes] = useState(50);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topicId) return;
    onAdd({ topicId, startTime, plannedMinutes: Number(plannedMinutes) });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>⏱️ Schedule Study Block</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            📖 Link to Syllabus Topic
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)} required>
              {subjects.map((s) => (
                <optgroup key={s.id} label={s.name}>
                  {s.topics.map((t) => (
                    <option key={t.id} value={t.id}>{t.title} ({t.status})</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label>
              🕐 Start Time
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            </label>
            <label>
              ⏳ Planned Duration (min)
              <input
                type="number"
                min="10"
                max="240"
                step="5"
                value={plannedMinutes}
                onChange={(e) => setPlannedMinutes(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add to Today's Plan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddSubjectModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#4f46e5');
  const [targetDate, setTargetDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({ name: name.trim(), color, targetDate });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>📘 Add New Subject</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            Subject Name
            <input
              type="text"
              placeholder="e.g., Organic Chemistry"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <div className="form-row">
            <label>
              Accent Color
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
            <label>
              Target Exam Date (Optional)
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Subject</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddTopicModal({ subjectId, onClose, onAdd }) {
  const [chapter, setChapter] = useState('');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({ subjectId, chapter: chapter.trim(), title: title.trim(), difficulty });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>📖 Add Chapter / Topic</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            Chapter / Unit Name
            <input
              type="text"
              placeholder="e.g., Chapter 3: Thermodynamics"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              required
            />
          </label>
          <label>
            Topic Title
            <input
              type="text"
              placeholder="e.g., First Law & Enthalpy"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label>
            Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </label>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Topic</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddMarkModal({ subjects, onClose, onAdd }) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [examName, setExamName] = useState('');
  const [scored, setScored] = useState('');
  const [total, setTotal] = useState(50);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      subjectId,
      examName: examName.trim(),
      scored: Number(scored),
      total: Number(total),
      date,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>📝 Add Exam Mark</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            📘 Subject
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label>
            📝 Exam / Test Name
            <input
              type="text"
              placeholder="e.g., Mid-Term Quiz 1"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              required
            />
          </label>
          <div className="form-row">
            <label>
              ✅ Marks Obtained
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="e.g., 42"
                value={scored}
                onChange={(e) => setScored(e.target.value)}
                required
              />
            </label>
            <label>
              🎯 Max Marks
              <input
                type="number"
                min="1"
                step="0.5"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                required
              />
            </label>
          </div>
          <label>
            📅 Exam Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Mark</button>
          </div>
        </form>
      </div>
    </div>
  );
}
