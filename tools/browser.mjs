// Starts Chromium for the walk scripts: PLAYWRIGHT and CHROME when set, else the Playwright shipped with the project.
export async function launch() {
  const mod = process.env.PLAYWRIGHT
    ? await import(process.env.PLAYWRIGHT)
    : await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  return mod.chromium.launch({ executablePath: process.env.CHROME || undefined });
}
