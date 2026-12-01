import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

const specPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'openapi.yaml');
const spec = YAML.parse(readFileSync(specPath, 'utf8'));

const router = Router();

router.get('/openapi.json', (_req, res) => res.json(spec));
router.use('/', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'API - Site de Casamento' }));

export default router;
