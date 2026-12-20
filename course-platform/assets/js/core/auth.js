/* RBAC v5 — Roles, Blue/Orange Identity, Material Upload Permissions & Nav */
(function (g) {
  const ROLES = {
    student:    { label: 'Student',    color: '#2563eb', soft: '#e8f1ff', icon: 'student',    desc: 'Learn & play',    can: ['learn', 'own-progress'] },
    instructor: { label: 'Instructor', color: '#1d4ed8', soft: '#e8f1ff', icon: 'instructor', desc: 'Teach & upload',  can: ['learn', 'teach'] },
    admin:      { label: 'Admin',      color: '#ea580c', soft: '#fff2e8', icon: 'admin',      desc: 'Manage platform', can: ['learn', 'teach', 'admin'] }
  };

  const ROUTES = {
    '':            { perm: 'any',          title: 'Home' },
    weeks:         { perm: 'learn',        title: 'Weeks' },
    lessons:       { perm: 'learn',        title: 'Lesson' },
    games:         { perm: 'learn',        title: 'Games' },
    labs:          { perm: 'learn',        title: 'Practice Labs' },
    notes:         { perm: 'learn',        title: 'Interactive Study Hub' },
    progress:      { perm: 'own-progress', title: 'My Progress' },
    students:      { perm: 'teach',        title: 'Students' },
    gradebook:     { perm: 'teach',        title: 'Gradebook' },
    materials:     { perm: 'teach',        title: 'Upload Materials' },
    announcements: { perm: 'teach',        title: 'Announcements' },
    users:         { perm: 'admin',        title: 'Users & Roles' },
    course:        { perm: 'admin',        title: 'Course Settings' },
    permissions:   { perm: 'admin',        title: 'Permissions' }
  };

  const NAV = {
    student: [
      { group: 'Learn', items: [['', 'home', 'Home'], ['weeks', 'book', 'Weeks'], ['games', 'game', 'Games'], ['labs', 'flask', 'Practice Labs'], ['notes', 'file', 'Study Guides']] },
      { group: 'Me', items: [['progress', 'trophy', 'My Progress']] }
    ],
    instructor: [
      { group: 'Teach', items: [['', 'home', 'Dashboard'], ['materials', 'upload', 'Upload Materials'], ['gradebook', 'check', 'Gradebook'], ['students', 'users', 'Students'], ['announcements', 'megaphone', 'Announcements']] },
      { group: 'Preview', items: [['weeks', 'book', 'Weeks'], ['games', 'game', 'Games'], ['labs', 'flask', 'Practice Labs'], ['notes', 'file', 'Study Guides']] }
    ],
    admin: [
      { group: 'Administer', items: [['', 'home', 'Dashboard'], ['users', 'key', 'Users & Roles'], ['course', 'settings', 'Course Settings'], ['permissions', 'shield', 'Permissions']] },
      { group: 'Teaching Tools', items: [['materials', 'upload', 'Upload Materials'], ['gradebook', 'check', 'Gradebook'], ['students', 'users', 'Students'], ['announcements', 'megaphone', 'Announcements']] }
    ]
  };

  const CAPABILITIES = [
    ['Open weeks, interactive games & practice labs', 'learn'],
    ['Read & download uploaded study guides', 'learn'],
    ['Take quizzes & save own progress', 'own-progress'],
    ['Upload course materials (PDFs, slides, notes)', 'teach'],
    ['See all students & grade submissions', 'teach'],
    ['Post class announcements', 'teach'],
    ['Add users, change roles & toggle weeks', 'admin']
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
