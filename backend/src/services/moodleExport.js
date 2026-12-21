import { COURSE_META, QUIZZES, WEEKS } from '../db/curriculum.js';

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateMoodleXML() {
  const parts = ['<?xml version="1.0" encoding="UTF-8"?>', '<quiz>'];

  for (const quiz of Object.values(QUIZZES)) {
    parts.push(`
  <question type="category">
    <category><text>$course$/top/${escXml(COURSE_META.moduleCode)} - ${escXml(quiz.category)}</text></category>
  </question>`);

    quiz.questions.forEach((item, idx) => {
      const answersXml = item.opts
        .map((opt, oi) => {
          const fraction = oi === item.ans ? '100' : '0';
          const fb = oi === item.ans ? item.fb : 'Review the worked example and simulation outcome for this week.';
          return `
    <answer fraction="${fraction}" format="html">
      <text><![CDATA[<p>${escXml(opt)}</p>]]></text>
      <feedback format="html"><text><![CDATA[<p>${escXml(fb)}</p>]]></text></feedback>
    </answer>`;
        })
        .join('');

      parts.push(`
  <question type="multichoice">
    <name><text>${escXml(quiz.id.toUpperCase())}_Q${idx + 1}</text></name>
    <questiontext format="html"><text><![CDATA[<p>${escXml(item.q)}</p>]]></text></questiontext>
    <generalfeedback format="html"><text><![CDATA[<p>${escXml(item.fb)}</p>]]></text></generalfeedback>
    <defaultgrade>1.0000000</defaultgrade>
    <penalty>0.0000000</penalty>
    <single>true</single>
    <shuffleanswers>true</shuffleanswers>
    <answernumbering>abc</answernumbering>${answersXml}
  </question>`);
    });
  }

  parts.push('</quiz>\n');
  return parts.join('\n');
}

export function buildMoodleManifest(baseUrl) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const embeddableGames = [];

  for (const w of WEEKS) {
    const pushGame = (g) => {
      const embedUrl = `${cleanBase}/embed/game/${g.slug}`;
      embeddableGames.push({
        week: w.num,
        slug: g.slug,
        title: g.title,
        duration: g.duration,
        embedUrl,
        iframeSnippet: `<iframe src="${embedUrl}" width="100%" height="680" style="border:1px solid #e6e2d8;border-radius:14px;" loading="lazy" title="${g.title}"></iframe>`,
      });
    };
    pushGame(w.game);
    if (w.secondaryGame) pushGame(w.secondaryGame);
  }

  const totalQuestions = Object.values(QUIZZES).reduce((s, q) => s + q.questions.length, 0);

  return {
    moduleCode: COURSE_META.moduleCode,
    moduleName: COURSE_META.moduleName,
    totalQuestions,
    categoryCount: Object.keys(QUIZZES).length,
    embeddableGames,
  };
}
