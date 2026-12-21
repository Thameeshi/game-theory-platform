import { db } from './database.js';
import { WEEKS } from './curriculum.js';
import { hashPassword } from '../middleware/auth.js';

const DROPIN_DEFAULTS = {
  w1: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week1-Orientation',
    note: 'Recorded summary posted: Course orientation, 48-hour async simulation rules, and turning stories into 2×2 tables.',
  },
  w2: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week2-MatrixClinic',
    note: 'Recorded summary posted: Step-by-step walkthrough of dominant strategy elimination & spotting multiple Nash equilibria.',
  },
  w3: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week3-MixedStrategies',
    note: 'Recorded summary posted: Live class Matching Pennies experiment and keeping mixed probabilities algebra-light.',
  },
  w4: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week4-MidCourseRevision',
    note: 'Recorded summary posted: Weeks 1–4 revision clinic ahead of the 45-minute Mid-Course Test.',
  },
  w5: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week5-TournamentReplay',
    note: 'Recorded summary posted: Live replay of the class Tit-for-Tat Tournament and guidance for the Group Strategy Wiki.',
  },
  w6: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week6-BackwardInduction',
    note: 'Recorded summary posted: Drawing sequential game trees and testing non-credible market-entry threats.',
  },
  w7: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week7-AuctionsAndBargaining',
    note: 'Recorded summary posted: First-price vs Vickrey second-price bidding Q&A + Week 8 Capstone brief preview.',
  },
  w8: {
    schedule: 'Thursday · 7:00 PM – 8:00 PM IST',
    url: 'https://meet.jit.si/IM2204-Week8-CapstoneColloquium',
    note: 'Recorded summary posted: Attacker-defender mixed patrols, Capstone rubric Q&A, and closing cohort reflections.',
  },
};

export function seedDatabase() {
  const insertWeek = db.prepare(`
    INSERT OR IGNORE INTO week_settings (week_id, is_published, window_status, dropin_schedule, dropin_url, recording_note)
    VALUES (?, 1, 'open', ?, ?, ?)
  `);
  for (const w of WEEKS) {
    const d = DROPIN_DEFAULTS[w.id] || { schedule: 'Thursday · 7:00 PM IST', url: '', note: '' };
    insertWeek.run(w.id, d.schedule, d.url, d.note);
  }

  // Ensure starter lecturer-shared materials exist (idempotent for existing DBs too)
  const matCount = db.prepare('SELECT COUNT(*) AS c FROM week_materials').get().c;
  if (matCount === 0) {
    const staff = db.prepare("SELECT id FROM users WHERE role = 'instructor' ORDER BY id LIMIT 1").get();
    if (staff) {
      const addMat = db.prepare(
        'INSERT INTO week_materials (week_id, author_id, title, kind, description, url) VALUES (?, ?, ?, ?, ?, ?)'
      );
      addMat.run(
        'w1',
        staff.id,
        'Week 1 Quick Start Guide',
        'note',
        'Start by playing "Guess 2/3 of the Average" once before reading the slides. Think about what your classmates are likely to pick!',
        ''
      );
      addMat.run(
        'w2',
        staff.id,
        '2×2 Matrix Cheat Sheet',
        'slides',
        'A simple step-by-step guide to finding Best Responses and circling Nash Equilibria in any 2-player table.',
        ''
      );
      addMat.run(
        'w3',
        staff.id,
        'Penalty Kick Pattern Tip',
        'note',
        'After 10 kicks in Penalty Shootout, check your Shot Map: if you pick one corner more than half the time, the AI keeper catches you.',
        ''
      );
      addMat.run(
        'w4',
        staff.id,
        'Mid-Course Revision Checklist',
        'pdf',
        'Covers Weeks 1 to 4: players & payoffs, Nash equilibrium, mixed strategies, and spotting a Prisoner’s Dilemma.',
        ''
      );
    }
  }

  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) {
    // Idempotently upgrade any existing DB to clean dummy names & IM 2204 branding
    db.prepare("UPDATE users SET email = 'alex.silva@itm.ac.lk', full_name = 'Alex Silva', index_number = '220104A' WHERE username = 'student'").run();
    db.prepare("UPDATE users SET email = 'a.fernando@itm.ac.lk', full_name = 'Dr. Aravinda Fernando', nickname = 'DrFernando', index_number = 'LEC-014' WHERE username = 'instructor'").run();
    db.prepare("UPDATE users SET email = 'lms.admin@itm.ac.lk', full_name = 'Rohan Wijesinghe', nickname = 'SysAdmin', index_number = 'ADM-001' WHERE username = 'admin'").run();
    db.prepare("UPDATE users SET email = 'maya.f@itm.ac.lk', full_name = 'Maya Fernando', index_number = '220118C' WHERE username IN ('kasun', 'maya')").run();
    db.prepare("UPDATE users SET email = 'nimal.j@itm.ac.lk', full_name = 'Nimal Jayasinghe', index_number = '220125K' WHERE username IN ('chamodi', 'nimal')").run();
    db.prepare("UPDATE users SET email = 'tara.m@itm.ac.lk', full_name = 'Tara Mendis', index_number = '220132M' WHERE username IN ('mewan', 'tara')").run();
    db.prepare(
      "UPDATE announcements SET title = REPLACE(title, 'IS 4000', 'IM 2204'), body = REPLACE(body, ' or inside Moodle', '') WHERE title LIKE '%IS 4000%' OR body LIKE '%Moodle%'"
    ).run();
    const gCount = db.prepare('SELECT COUNT(*) AS c FROM equilibrium_gallery').get().c;
    if (gCount === 0) {
      const anyStudent = db.prepare("SELECT id FROM users WHERE role = 'student' ORDER BY id LIMIT 1").get();
      if (anyStudent) {
        db.prepare(
          'INSERT INTO equilibrium_gallery (user_id, week_id, title, scenario, equilibrium_note) VALUES (?, ?, ?, ?, ?)'
        ).run(
          anyStudent.id,
          'w2',
          'The Corridor Side-Step Dance',
          'Two students walk toward each other in the IT faculty corridor and both step left, then both step right, blocking each other twice before passing.',
          'Two pure Nash equilibria (Both keep Left, Both keep Right) — failing to align on a focal convention puts players in an awkward loop!'
        );
        db.prepare(
          'INSERT INTO equilibrium_gallery (user_id, week_id, title, scenario, equilibrium_note) VALUES (?, ?, ?, ?, ?)'
        ).run(
          anyStudent.id,
          'w4',
          'The Shared Kettle Refill Standoff',
          'Everyone in the study room wants hot water for coffee, but nobody refills the empty kettle hoping the next person will boil it.',
          'Classic public-goods Prisoner’s Dilemma: waiting dominates individually, leaving everyone with cold coffee.'
        );
      }
    }
    return;
  }

  const insertUser = db.prepare(`
    INSERT INTO users (username, email, full_name, nickname, index_number, role, password_hash, password_salt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const demoUsers = [
    ['student', 'alex.silva@itm.ac.lk', 'Alex Silva', 'NashRunner', '220104A', 'student', 'Student@2026'],
    ['instructor', 'a.fernando@itm.ac.lk', 'Dr. Aravinda Fernando', 'DrFernando', 'LEC-014', 'instructor', 'Teach@2026'],
    ['admin', 'lms.admin@itm.ac.lk', 'Rohan Wijesinghe', 'SysAdmin', 'ADM-001', 'admin', 'Admin@2026'],
    ['maya', 'maya.f@itm.ac.lk', 'Maya Fernando', 'RandomFox', '220118C', 'student', 'Student@2026'],
    ['nimal', 'nimal.j@itm.ac.lk', 'Nimal Jayasinghe', 'ForgivingTFT', '220125K', 'student', 'Student@2026'],
    ['tara', 'tara.m@itm.ac.lk', 'Tara Mendis', 'CyberShield', '220132M', 'student', 'Student@2026'],
  ];

  const userIds = {};
  for (const [username, email, fullName, nickname, idx, role, pw] of demoUsers) {
    const { hash, salt } = hashPassword(pw);
    const info = insertUser.run(username, email, fullName, nickname, idx, role, hash, salt);
    userIds[username] = Number(info.lastInsertRowid);
  }

  // Announcements
  const insertAnn = db.prepare('INSERT INTO announcements (author_id, title, body, pinned) VALUES (?, ?, ?, ?)');
  insertAnn.run(
    userIds.instructor,
    'Welcome to IM 2204 — Strategic Thinking & Game Theory',
    'Each weekly module opens with an interactive strategic simulation before introducing formal notation. Simulations remain open inside a flexible 48-hour asynchronous window so you can participate smoothly from laptop or mobile.',
    1
  );
  insertAnn.run(
    userIds.instructor,
    'Mid-Course Assessment & Week 5 Tournament Guidelines',
    'Remember that Weekly Quizzes allow 2 attempts (highest score counts), whereas the Week 4 Mid-Course Test is a timed single-attempt assessment. In Week 5, publish your custom rule analysis to the Group Strategy Wiki.',
    0
  );

  // Forum discussions with threaded peer replies & Lecturer responses (48h SLA)
  const insertForum = db.prepare('INSERT INTO forum_posts (week_id, user_id, parent_id, body) VALUES (?, ?, ?, ?)');
  const p1 = Number(
    insertForum.run(
      'w1',
      userIds.maya,
      null,
      'Picking a seat near the power socket in Lab 3 before a 3-hour software practical is a real strategic game: players are batchmates, strategies are arrive 20 mins early vs arrive on time, and payoffs balance sleep against laptop battery!'
    ).lastInsertRowid
  );
  insertForum.run(
    'w1',
    userIds.nimal,
    p1,
    'Spot on! Hostel Wi-Fi at 9 PM has the exact same interdependent payoff structure — when everyone streams in 1080p simultaneously, bandwidth collapses for the whole floor.'
  );
  insertForum.run(
    'w1',
    userIds.instructor,
    p1,
    'Excellent identification of all four building blocks (players, strategies, payoffs, and simultaneous information). Notice how your hostel Wi-Fi reply already foreshadows our Week 4 Prisoner’s Dilemma!'
  );

  const p2 = Number(
    insertForum.run(
      'w2',
      userIds.tara,
      null,
      'Our entire batch coordinates project groups on WhatsApp even though Telegram handles large code archives better. Neither is dominant alone — it is a classic two-equilibrium coordination lock-in because nobody benefits by switching solo.'
    ).lastInsertRowid
  );
  insertForum.run(
    'w2',
    userIds.instructor,
    p2,
    'Great real-world coordination example. In Week 8 we revisit this exact mechanism under technology standards and network effects.'
  );

  insertForum.run(
    'w4',
    userIds.maya,
    null,
    'University group assignments turn into a Prisoner’s Dilemma whenever marks are shared equally regardless of contribution. Transparent Git commit logs and peer checkpoints act as effective payoff changers.'
  );
  insertForum.run(
    'w6',
    userIds.nimal,
    null,
    'In digital payments, moving second often beats moving first: late entrants observe regulatory bottlenecks on the game tree and avoid costly early compliance mistakes.'
  );

  // Nickname-only game leaderboards
  const insertScore = db.prepare('INSERT INTO game_scores (user_id, game_slug, week_id, score, metric_label) VALUES (?, ?, ?, ?, ?)');
  insertScore.run(userIds.maya, 'guess-two-thirds', 'w1', 96, 'Picked 22 (target 21.8)');
  insertScore.run(userIds.student, 'guess-two-thirds', 'w1', 91, 'Picked 24 (target 22.4)');
  insertScore.run(userIds.nimal, 'canteen-meetup', 'w2', 100, '4/4 focal coordination');
  insertScore.run(userIds.maya, 'penalty-shootout', 'w3', 9, '9/12 goals · 94% entropy');
  insertScore.run(userIds.nimal, 'penalty-shootout', 'w3', 8, '8/12 goals · 89% entropy');
  insertScore.run(userIds.tara, 'share-or-steal', 'w4', 8, '8 marks · Temptation payoff');
  insertScore.run(userIds.nimal, 'tit-for-tat-tournament', 'w5', 268, 'Forgiving TFT · Rank #1');
  insertScore.run(userIds.tara, 'tit-for-tat-tournament', 'w5', 252, 'Polite Cobra · Rank #2');
  insertScore.run(userIds.maya, 'price-war', 'w7', 164, 'Sustained tacit collusion');
  insertScore.run(userIds.tara, 'guard-the-servers', 'w8', 175, '92% uptime · Mixed defense');

  // Equilibrium of the Week Gallery (Enjoyment activity)
  const insertGallery = db.prepare(
    'INSERT INTO equilibrium_gallery (user_id, week_id, title, scenario, equilibrium_note) VALUES (?, ?, ?, ?, ?)'
  );
  const g1 = Number(
    insertGallery.run(
      userIds.nimal,
      'w2',
      'The Corridor Side-Step Dance',
      'Two students walk toward each other in the IT faculty corridor and both step left, then both step right, blocking each other twice before passing.',
      'Two pure Nash equilibria (Both keep Left, Both keep Right) — failing to align on a focal convention puts players in an awkward mixed loop!'
    ).lastInsertRowid
  );
  const g2 = Number(
    insertGallery.run(
      userIds.tara,
      'w4',
      'The Shared Kettle Refill Standoff',
      'Everyone in the study room wants hot water for coffee, but nobody refills the empty kettle hoping the next person will boil it.',
      'Classic public-goods Prisoner’s Dilemma: waiting dominates individually, leaving everyone with cold coffee.'
    ).lastInsertRowid
  );
  db.prepare('INSERT INTO gallery_likes (gallery_id, user_id) VALUES (?, ?)').run(g1, userIds.maya);
  db.prepare('INSERT INTO gallery_likes (gallery_id, user_id) VALUES (?, ?)').run(g1, userIds.tara);
  db.prepare('INSERT INTO gallery_likes (gallery_id, user_id) VALUES (?, ?)').run(g2, userIds.nimal);

  // Classmate progress & quiz scores
  const insertStage = db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)');
  const insertQuiz = db.prepare('INSERT INTO quiz_attempts (user_id, quiz_id, score, total, pct, answers_json) VALUES (?, ?, ?, ?, ?, ?)');

  // Demo student starts mid-Week 2 so student portal looks active and realistic
  for (const st of ['play', 'reflect', 'learn', 'practice', 'discuss']) insertStage.run(userIds.student, 'w1', st);
  insertStage.run(userIds.student, 'w2', 'play');
  insertQuiz.run(userIds.student, 'pretest', 5, 10, 50, '[]');
  insertQuiz.run(userIds.student, 'q1', 5, 5, 100, '[]');
  db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)').run(userIds.student, 'b_w1');

  for (const w of ['w1', 'w2', 'w3', 'w4', 'w5']) {
    for (const st of ['play', 'reflect', 'learn', 'practice', 'discuss']) {
      insertStage.run(userIds.maya, w, st);
      insertStage.run(userIds.nimal, w, st);
    }
  }
  for (const w of ['w1', 'w2', 'w3']) {
    for (const st of ['play', 'reflect', 'learn', 'practice', 'discuss']) {
      insertStage.run(userIds.tara, w, st);
    }
  }

  insertQuiz.run(userIds.maya, 'pretest', 5, 10, 50, '[]');
  insertQuiz.run(userIds.maya, 'q1', 5, 5, 100, '[]');
  insertQuiz.run(userIds.maya, 'q2', 5, 6, 83, '[]');
  insertQuiz.run(userIds.maya, 'q3', 4, 5, 80, '[]');
  insertQuiz.run(userIds.maya, 'midtest', 13, 15, 87, '[]');
  insertQuiz.run(userIds.maya, 'q4', 5, 6, 83, '[]');
  insertQuiz.run(userIds.maya, 'posttest', 9, 10, 90, '[]');

  insertQuiz.run(userIds.nimal, 'pretest', 6, 10, 60, '[]');
  insertQuiz.run(userIds.nimal, 'q1', 4, 5, 80, '[]');
  insertQuiz.run(userIds.nimal, 'q2', 6, 6, 100, '[]');
  insertQuiz.run(userIds.nimal, 'q3', 5, 5, 100, '[]');
  insertQuiz.run(userIds.nimal, 'midtest', 14, 15, 93, '[]');
  insertQuiz.run(userIds.nimal, 'q4', 6, 6, 100, '[]');
  insertQuiz.run(userIds.nimal, 'posttest', 9, 10, 90, '[]');

  insertQuiz.run(userIds.tara, 'pretest', 4, 10, 40, '[]');
  insertQuiz.run(userIds.tara, 'q1', 4, 5, 80, '[]');
  insertQuiz.run(userIds.tara, 'q2', 5, 6, 83, '[]');
  insertQuiz.run(userIds.tara, 'q3', 4, 5, 80, '[]');
  insertQuiz.run(userIds.tara, 'posttest', 8, 10, 80, '[]');

  // Journals (one pending for lecturer grading queue, one graded)
  db.prepare(`
    INSERT INTO journals (user_id, journal_id, week_id, content, word_count, solo_level, score, feedback)
    VALUES (?, 'j1', 'w3', ?, 168, NULL, NULL, '')
  `).run(
    userIds.maya,
    'Playing Penalty Shootout in Week 3 completely changed how I think about predictability in IT operations. In the first four rounds I subconsciously alternated Left and Right because it felt random, and the adaptive goalkeeper immediately caught my streak and blocked three kicks in a row. Linking this back to mixed-strategy Nash equilibrium made the concept click without heavy algebra: true strategic unpredictability means making the opponent indifferent across their choices rather than following human habits. In cybersecurity and software management, I now see why static vulnerability audit schedules or predictable promotional discounts are easily exploited by rivals and attackers. Instead of relying on fixed habits, randomizing defense patrols or staggering release audits removes the adversary’s informational edge. Going forward, whenever I face a zero-sum competitive scenario, I will check whether my pattern can be modeled by an adaptive rival and use weighted randomization when needed.'
  );

  db.prepare(`
    INSERT INTO journals (user_id, journal_id, week_id, content, word_count, solo_level, score, feedback, graded_by)
    VALUES (?, 'j1', 'w3', ?, 156, 'Relational', 88, 'Clear Relational connection between your shootout streak pattern and real cybersecurity audit randomization.', ?)
  `).run(
    userIds.nimal,
    'Before playing Penalty Shootout, I assumed switching corners after every goal was enough to stay unpredictable. Watching the AI frequency tracker predict my alternation by Round 6 showed me that deterministic switching is just as exploitable as kicking Right every time. Mixing strategies means choosing probabilities so the rival gets no extra expected payoff from guessing my habit. This directly mirrors penetration-testing schedules and fraud-audit sampling in IT governance.',
    userIds.instructor
  );

  // Group Strategy Wiki Report
  db.prepare(`
    INSERT INTO wiki_reports (user_id, group_name, strategy_name, body, score, feedback, graded_by)
    VALUES (?, 'Team Alpha', 'Forgiving-TFT Shield', ?, 88, 'Strong Relational analysis connecting shadow of the future to noise resilience.', ?)
  `).run(
    userIds.nimal,
    'Our group tested six custom rules in the Week 5 Tit-for-Tat Arena. Pure Always Defect scored well early against Always Cooperate, but collapsed whenever matched against retaliatory bots. Our winning rule — Forgiving-TFT Shield — starts cooperatively, retaliates immediately on defection, and forgives after two consecutive cooperative turns. This mirrors Axelrod (1984): being nice, retaliatory, forgiving, and clear sustains high joint payoffs over indefinite horizons.',
    userIds.instructor
  );

  // Classmate Capstone draft (available for peer review in Week 8 & pending lecturer grading!)
  db.prepare(`
    INSERT INTO capstones (user_id, scenario, title, content, word_count, concepts_used, peer_reviewed, solo_level, score, feedback)
    VALUES (?, 'patching', 'Mixed-Strategy Zero-Day Patch Triage for a Campus Cloud', ?, 215, ?, 0, NULL, NULL, '')
  `).run(
    userIds.tara,
    'Our university IT operations team manages three production clusters: Student Records (high value), LMS Portal (medium value), and Lab Mirror (low value), with budget for only one deep emergency audit window per night. Framing this as an asymmetric Attacker-Defender game shows why deterministic defense fails: if defenders always guard Student Records, an adaptive attacker shifts to LMS Portal uncontested. Applying Mixed-Strategy Nash Equilibrium, patrol probabilities must weight server value so the attacker becomes indifferent across targets. Second, vendor SLA negotiations follow Sequential Backward Induction: threatening to terminate a cloud vendor mid-semester is non-credible unless a warm backup replica lowers our switching cost on the game tree. Third, long-term vulnerability disclosure relies on Repeated Game reputation (shadow of the future) rather than one-shot Prisoner’s Dilemma incentives. Model limitations: real attackers face bounded information and intrinsic motives not captured by known numeric payoff tables.',
    JSON.stringify(['Mixed Strategies', 'Backward Induction', 'Repeated Games'])
  );

  // Pilot evaluation surveys
  const insertSurvey = db.prepare(
    'INSERT INTO surveys (user_id, engagement, usability, enjoyment, mobile_ease, comment) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertSurvey.run(userIds.nimal, 5, 5, 5, 5, 'Playing the game before seeing the matrix made Nash equilibrium click immediately on my phone.');
  insertSurvey.run(userIds.maya, 5, 4, 5, 5, 'Penalty Shootout and Tit-for-Tat Tournament were super engaging and low-data.');

  // Starter shared materials so Lecturer & Student courses visibly connect from day one
  const addMat = db.prepare(
    'INSERT INTO week_materials (week_id, author_id, title, kind, description, url) VALUES (?, ?, ?, ?, ?, ?)'
  );
  addMat.run('w1', userIds.instructor, 'Week 1 Quick Start Guide', 'note', 'Start by playing "Guess 2/3 of the Average" once before reading the slides. Think about what your classmates are likely to pick!', '');
  addMat.run('w2', userIds.instructor, '2×2 Matrix Cheat Sheet', 'slides', 'A simple step-by-step guide to finding Best Responses and circling Nash Equilibria in any 2-player table.', '');
  addMat.run('w3', userIds.instructor, 'Penalty Kick Pattern Tip', 'note', 'After 10 kicks in Penalty Shootout, check your Shot Map: if you pick one corner more than half the time, the AI keeper catches you.', '');
  addMat.run('w4', userIds.instructor, 'Mid-Course Revision Checklist', 'pdf', 'Covers Weeks 1 to 4: players & payoffs, Nash equilibrium, mixed strategies, and spotting a Prisoner’s Dilemma.', '');
}
