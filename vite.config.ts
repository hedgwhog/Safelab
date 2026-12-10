import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

// config + remove ._ files
function removeAppleDoubleFiles(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.name.startsWith('._')) rmSync(path, { recursive: true, force: true });
    else if (entry.isDirectory()) removeAppleDoubleFiles(path);
  }
}

function cleanAppleDouble(): Plugin {
  let outDir = 'dist';
  return {
    name: 'clean-apple-double',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      removeAppleDoubleFiles(outDir);
    },
  };
}

export default defineConfig({
  plugins: [cleanAppleDouble()],
  // exFAT file checks manually
  server: {
    watch: { usePolling: true, interval: 300 },
  },
});
