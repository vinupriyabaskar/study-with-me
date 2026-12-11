export const STORAGE_KEY = 'study_with_me_react_v1';

export function getInitialData() {
  return {
    streak: 5,
    dailyGoalMinutes: 240,
    breaksCount: 2,
    breakMinutes: 15,
    subjects: [
      {
        id: 'sub-1',
        name: 'Mathematics',
        color: '#4f46e5',
        targetDate: '2027-02-15',
        topics: [
          { id: 't-1', chapter: 'Unit 1: Calculus', title: 'Limits & Continuity', status: 'Completed', difficulty: 'Easy' },
          { id: 't-2', chapter: 'Unit 1: Calculus', title: 'Definite Integration', status: 'In Progress', difficulty: 'Hard' },
          { id: 't-3', chapter: 'Unit 2: Linear Algebra', title: 'Eigenvalues & Eigenvectors', status: 'Needs Revision', difficulty: 'Medium' },
          { id: 't-4', chapter: 'Unit 2: Linear Algebra', title: 'Vector Spaces', status: 'Not Started', difficulty: 'Hard' },
        ],
      },
      {
        id: 'sub-2',
        name: 'Physics',
        color: '#0ea5e9',
        targetDate: '2027-02-20',
        topics: [
          { id: 't-5', chapter: 'Ch 1: Mechanics', title: 'Rotational Dynamics', status: 'Completed', difficulty: 'Hard' },
          { id: 't-6', chapter: 'Ch 2: Electromagnetism', title: "Gauss's Law", status: 'In Progress', difficulty: 'Medium' },
          { id: 't-7', chapter: 'Ch 2: Electromagnetism', title: "Faraday's Induction", status: 'Not Started', difficulty: 'Medium' },
        ],
      },
      {
        id: 'sub-3',
        name: 'Computer Science',
        color: '#10b981',
        targetDate: '2027-03-01',
        topics: [
          { id: 't-8', chapter: 'Algorithms', title: 'Graph Traversal (BFS/DFS)', status: 'Completed', difficulty: 'Medium' },
          { id: 't-9', chapter: 'Algorithms', title: 'Dynamic Programming Basics', status: 'Needs Revision', difficulty: 'Hard' },
          { id: 't-10', chapter: 'Databases', title: 'Normalization & B-Trees', status: 'Not Started', difficulty: 'Easy' },
        ],
      },
    ],
    blocks: [
      { id: 'b-1', topicId: 't-1', startTime: '09:00', plannedMinutes: 50, actualMinutes: 55, status: 'completed' },
      { id: 'b-2', topicId: 't-8', startTime: '10:15', plannedMinutes: 45, actualMinutes: 45, status: 'completed' },
      { id: 'b-3', topicId: 't-2', startTime: '14:00', plannedMinutes: 50, actualMinutes: 15, status: 'planned' },
      { id: 'b-4', topicId: 't-6', startTime: '16:00', plannedMinutes: 60, actualMinutes: 0, status: 'planned' },
    ],
    marks: [
      { id: 'm-1', subjectId: 'sub-1', examName: 'Calculus Quiz 1', scored: 44, total: 50, date: '2026-12-03' },
      { id: 'm-2', subjectId: 'sub-2', examName: 'Mechanics Unit Test', scored: 38, total: 50, date: '2026-12-06' },
      { id: 'm-3', subjectId: 'sub-3', examName: 'Algorithms Lab Exam', scored: 92, total: 100, date: '2026-12-08' },
    ],
  };
}

export function formatMinutes(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function findTopicInfo(subjects, topicId) {
  for (const sub of subjects) {
    const topic = sub.topics.find((t) => t.id === topicId);
    if (topic) return { subject: sub, topic };
  }
  return null;
}
