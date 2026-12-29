import type { AstroIntegration } from 'astro';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const recordRetention = (retentionDays: number | null): AstroIntegration => {
  let folder: URL;

  return {
    name: 'record-retention',
    hooks: {
      'astro:config:done': ({ config }) => {
        folder = config.build.server;
      },
      'astro:build:done': () => {
        const serverFolder = fileURLToPath(folder);
        mkdirSync(serverFolder, { recursive: true });
        writeFileSync(
          `${serverFolder}retention.json`,
          JSON.stringify({ retentionDays }),
        );
      },
    },
  };
};