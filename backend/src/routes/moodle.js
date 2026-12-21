import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { buildMoodleManifest, generateMoodleXML } from '../services/moodleExport.js';

const router = Router();
router.use(requireAuth, requireRole('instructor', 'admin'));

router.get('/manifest', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return res.json(buildMoodleManifest(baseUrl));
});

router.get('/question-bank.xml', (_req, res) => {
  const xml = generateMoodleXML();
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="IM2204-Game-Theory-74-Questions-Moodle.xml"');
  return res.send(xml);
});

export default router;
