import { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEY, getInitialData, findTopicInfo } from './data/initialData';
import { checkHealth, fetchItems, createItem, deleteItem } from './api';
import Sidebar from './components/Sidebar';
import TodayView from './components/TodayView';
import SyllabusView from './components/SyllabusView';
import AnalyticsView from './components/AnalyticsView';
import MarksView from './components/MarksView';
import { AddBlockModal, AddSubjectModal, AddTopicModal, AddMarkModal } from './components/Modals';

const VIEW_TITLES = {
  today: "📅 Today's Study Plan",
  syllabus: '📖 Syllabus Manager',
  analytics: '📊 Planned vs. Actual & Coverage',
  marks: '📝 Exam Marks Tracker',
};

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load saved state', e);
    }
    return getInitialData();
  });

  const [currentView, setCurrentView] = useState('today');
  const [activeBlockId, setActiveBlockId] = useState('b-3');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    checkHealth()
      .then(() => {
        setApiConnected(true);
        return fetchItems();
      })
      .then((items) => {
        if (Array.isArray(items) && items.length > 0) {
          console.log('Loaded items from SQLite backend:', items);
        }
      })
      .catch(() => setApiConnected(false));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const handleLogStudyMinutes = useCallback((blockId, mins) => {
    if (!blockId) return;
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId ? { ...b, actualMinutes: b.actualMinutes + mins } : b
      ),
    }));
  }, []);

  const handleBreakCompleted = useCallback((mins) => {
    setState((prev) => ({
      ...prev,
      breaksCount: prev.breaksCount + 1,
      breakMinutes: prev.breakMinutes + mins,
    }));
  }, []);

  const handleCompleteBlock = useCallback((blockId) => {
    setState((prev) => {
      const block = prev.blocks.find((b) => b.id === blockId);
      if (!block) return prev;
      const info = findTopicInfo(prev.subjects, block.topicId);
      return {
        ...prev,
        blocks: prev.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                actualMinutes: b.actualMinutes === 0 ? b.plannedMinutes : b.actualMinutes,
                status: 'completed',
              }
            : b
        ),
        subjects: info
          ? prev.subjects.map((s) =>
              s.id === info.subject.id
                ? {
                    ...s,
                    topics: s.topics.map((t) =>
                      t.id === info.topic.id && t.status === 'Not Started'
                        ? { ...t, status: 'In Progress' }
                        : t
                    ),
                  }
                : s
            )
          : prev.subjects,
      };
    });
    showToast('Block completed and actual time logged!');
  }, [showToast]);

  const handleRolloverBlock = async (blockId) => {
    const block = state.blocks.find((b) => b.id === blockId);
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== blockId),
    }));
    if (activeBlockId === blockId) setActiveBlockId(null);
    if (block?.dbId && apiConnected) {
      try {
        await deleteItem(block.dbId);
      } catch (e) {
        console.warn('Failed to delete from backend:', e);
      }
    }
    showToast("Study block rolled over to tomorrow's plan.");
  };

  const handleUpdateTopicStatus = (subjectId, topicId, newStatus) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: s.topics.map((t) => (t.id === topicId ? { ...t, status: newStatus } : t)),
            }
          : s
      ),
    }));
    showToast(`Updated topic status to ${newStatus}`);
  };

  const handleAddBlock = async ({ topicId, startTime, plannedMinutes }) => {
    const info = findTopicInfo(state.subjects, topicId);
    let dbId = null;
    if (apiConnected) {
      try {
        const created = await createItem({
          title: info ? info.topic.title : 'Study Block',
          subject: info ? info.subject.name : 'General',
          status: 'planned',
          planned_minutes: plannedMinutes,
        });
        dbId = created.id;
      } catch (e) {
        console.warn('Failed to save to backend:', e);
      }
    }
    setState((prev) => ({
      ...prev,
      blocks: [
        ...prev.blocks,
        {
          id: 'b-' + Date.now(),
          dbId,
          topicId,
          startTime,
          plannedMinutes,
          actualMinutes: 0,
          status: 'planned',
        },
      ],
    }));
    showToast(dbId ? 'Study block saved to SQLite & schedule!' : "Study block added to today's schedule!");
  };

  const handleAddSubject = ({ name, color, targetDate }) => {
    setState((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        { id: 'sub-' + Date.now(), name, color, targetDate, topics: [] },
      ],
    }));
    showToast(`Added subject "${name}"`);
  };

  const handleAddTopic = ({ subjectId, chapter, title, difficulty }) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: [
                ...s.topics,
                { id: 't-' + Date.now(), chapter, title, status: 'Not Started', difficulty },
              ],
            }
          : s
      ),
    }));
    showToast(`Added topic "${title}"`);
  };

  const handleAddMark = ({ subjectId, examName, scored, total, date }) => {
    setState((prev) => ({
      ...prev,
      marks: [...prev.marks, { id: 'm-' + Date.now(), subjectId, examName, scored, total, date }],
    }));
    showToast(`Saved mark for "${examName}"!`);
  };

  const handleDeleteMark = (markId) => {
    setState((prev) => ({
      ...prev,
      marks: prev.marks.filter((m) => m.id !== markId),
    }));
    showToast('Exam mark removed.');
  };

  const handleResetDemo = () => {
    setState(getInitialData());
    setActiveBlockId('b-3');
    showToast('Demo data restored.');
  };

  const allTopics = state.subjects.flatMap((s) => s.topics);
  const completedTopics = allTopics.filter((t) => t.status === 'Completed').length;
  const overallPct = allTopics.length ? Math.round((completedTopics / allTopics.length) * 100) : 0;

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="app-shell">
      <Sidebar
        currentView={currentView}
        onSelectView={setCurrentView}
        overallPct={overallPct}
        completedTopics={completedTopics}
        totalTopics={allTopics.length}
        onResetDemo={handleResetDemo}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{VIEW_TITLES[currentView]}</h1>
            <p className="subtitle">{todayLabel}</p>
          </div>
          <div className="topbar-actions">
            <div className="badge" title="Backend API status">
              {apiConnected ? '🟢 API Connected' : '🔴 API Offline'}
            </div>
            <div className="streak-pill" title="Consecutive study days">
              🔥 {state.streak}-day streak
            </div>
            <button className="btn btn-secondary" onClick={() => setModal({ type: 'mark' })}>
              + 📝 Add Mark
            </button>
            <button className="btn btn-primary" onClick={() => setModal({ type: 'block' })}>
              + ⏱️ Add Study Block
            </button>
          </div>
        </header>

        {currentView === 'today' && (
          <TodayView
            state={state}
            activeBlockId={activeBlockId}
            onSelectBlock={(id) => {
              setActiveBlockId(id);
              showToast('Block selected in Focus Timer.');
            }}
            onRolloverBlock={handleRolloverBlock}
            onLogStudyMinutes={handleLogStudyMinutes}
            onBreakCompleted={handleBreakCompleted}
            onCompleteBlock={handleCompleteBlock}
            onShowToast={showToast}
          />
        )}

        {currentView === 'syllabus' && (
          <SyllabusView
            subjects={state.subjects}
            onUpdateTopicStatus={handleUpdateTopicStatus}
            onOpenAddSubject={() => setModal({ type: 'subject' })}
            onOpenAddTopic={(subjectId) => setModal({ type: 'topic', subjectId })}
          />
        )}

        {currentView === 'analytics' && (
          <AnalyticsView subjects={state.subjects} blocks={state.blocks} />
        )}

        {currentView === 'marks' && (
          <MarksView
            subjects={state.subjects}
            marks={state.marks}
            onOpenAddMark={() => setModal({ type: 'mark' })}
            onDeleteMark={handleDeleteMark}
          />
        )}
      </main>

      {modal?.type === 'block' && (
        <AddBlockModal
          subjects={state.subjects}
          onClose={() => setModal(null)}
          onAdd={handleAddBlock}
        />
      )}
      {modal?.type === 'subject' && (
        <AddSubjectModal onClose={() => setModal(null)} onAdd={handleAddSubject} />
      )}
      {modal?.type === 'topic' && (
        <AddTopicModal
          subjectId={modal.subjectId}
          onClose={() => setModal(null)}
          onAdd={handleAddTopic}
        />
      )}
      {modal?.type === 'mark' && (
        <AddMarkModal
          subjects={state.subjects}
          onClose={() => setModal(null)}
          onAdd={handleAddMark}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
