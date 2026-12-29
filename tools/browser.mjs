// Starts Chromium for the walk scripts: PLAYWRIGHT and CHROME when set, else the Playwright shipped with the project.
// If the project's Chromium download is missing, use a Chromium already in the Playwright cache instead of installing one.
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

function cachedChromium() {
  const root = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(root)) return undefined;
  for (const dir of readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()) {
    for (const tail of ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-win/chrome.exe']) {
      const file = join(root, dir, tail);
      if (existsSync(file)) return file;
    }
  }
  return undefined;
}

export async function launch() {
  const mod = process.env.PLAYWRIGHT
    ? await import(process.env.PLAYWRIGHT)
    : await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  const executablePath = process.env.CHROME || undefined;
  try {
    return await mod.chromium.launch({ executablePath });
  } catch (error) {
    if (executablePath) throw error;
    const local = cachedChromium();
    if (!local) throw error;
    return mod.chromium.launch({ executablePath: local });
  }
}
