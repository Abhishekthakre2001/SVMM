import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const directory = path.dirname(fileURLToPath(import.meta.url));
export const openApiDocument = YAML.parse(
  fs.readFileSync(path.join(directory, '..', 'docs', 'swagger.yaml'), 'utf8'),
);
