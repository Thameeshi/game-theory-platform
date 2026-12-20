/* RBAC — roles, permissions, route guards and role-specific navigation */
(function (g) {
  const ROLES = {
    student:    { label: 'Student',    color: '#4f46e5', soft: '#eef2ff', emoji: '🎓', desc: 'Learn & play',          can: ['learn', 'own-progress'] },
    instructor: { label: 'Instructor', color: '#059669', soft: '#ecfdf5', emoji: '🧑‍🏫', desc: 'Teach & grade',        can: ['learn', 'teach'] },
    admin:      { label: 'Admin',      color: '#e11d48', soft: '#fff1f2', emoji: '🛡️', desc: 'Manage users',          can: ['learn', 'teach', 'admin'] }
  };

  // Every page and the permission it needs
  const ROUTES = {
    '':            { perm: 'any',          title: 'Home' },
    weeks:         { perm: 'learn',        title: 'Weeks' },
    lessons:       { perm: 'learn',        title: 'Lesson' },
    games:         { perm: 'learn',        title: 'Games' },
    labs:          { perm: 'learn',        title: 'Labs' },
    notes:         { perm: 'learn',        title: 'Notes' },
    progress:      { perm: 'own-progress', title: 'My Progress' },
    students:      { perm: 'teach',        title: 'Students' },
    gradebook:     { perm: 'teach',        title: 'Gradebook' },
    announcements: { perm: 'teach',        title: 'Announcements' },
    users:         { perm: 'admin',        title: 'Users & Roles' },
    course:        { perm: 'admin',        title: 'Course Settings' },
    permissions:   { perm: 'admin',        title: 'Permissions' }
  };

  // Each role gets its own sidebar
  const NAV = {
    student: [
      { group: 'Learn', items: [['', 'home', 'Home'], ['weeks', 'book', 'Weeks'], ['games', 'game', 'Games'], ['labs', 'flask', 'Labs'], ['notes', 'file', 'Notes']] },
      { group: 'Me', items: [['progress', 'trophy', 'My Progress']] }
    ],
    instructor: [
      { group: 'Teach', items: [['', 'home', 'Dashboard'], ['students', 'users', 'Students'], ['gradebook', 'check', 'Gradebook'], ['announcements', 'megaphone', 'Announcements']] },
      { group: 'Course content', items: [['weeks', 'book', 'Weeks'], ['games', 'game', 'Games'], ['labs', 'flask', 'Labs']] }
    ],
    admin: [
      { group: 'Administer', items: [['', 'home', 'Dashboard'], ['users', 'key', 'Users & Roles'], ['course', 'settings', 'Course Settings'], ['permissions', 'shield', 'Permissions']] },
      { group: 'Oversight', items: [['students', 'users', 'Students'], ['gradebook', 'check', 'Gradebook'], ['announcements', 'megaphone', 'Announcements'], ['weeks', 'book', 'Weeks']] }
    ]
  };

  // Shown on the Permissions page
  const CAPABILITIES = [
    ['Open weeks, games & labs', 'learn'],
    ['Take quizzes & save own progress', 'own-progress'],
    ['See all students & their progress', 'teach'],
    ['Grade journals, reports & capstones', 'teach'],
    ['Post announcements', 'teach'],
    ['Add users & change roles', 'admin'],
    ['Publish or hide weeks', 'admin']
  ];

  function can(user, perm) {
    if (!user) return false;
    if (perm === 'any') return true;
    const r = ROLES[user.role];
    return !!r && r.can.includes(perm);
  }
  function canRoute(user, top) {
    const r = ROUTES[top];
    return !!r && can(user, r.perm);
  }

  g.GTAuth = { ROLES, ROUTES, NAV, CAPABILITIES, can, canRoute };
})(window);
