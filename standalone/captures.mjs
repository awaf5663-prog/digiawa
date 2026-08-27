/**
 * Génère le jeu de captures marketing (desktop + mobile + parcours de commande).
 *
 * Sert à produire les visuels d'un template, d'un carrousel ou d'une page de
 * présentation. Les images vont dans captures/ — un dossier ignoré par git,
 * puisque tout y est régénérable depuis ce script.
 *
 * Prérequis :
 *   npm run build && npx next start -p 3331
 *   npx playwright install chromium   (une seule fois)
 *   node standalone/captures.mjs
 *
 * Variables d'environnement :
 *   CAPTURE_URL   — origine à capturer (défaut http://localhost:3331)
 *   CAPTURE_OUT   — dossier de sortie  (défaut ./captures)
 *   CHROMIUM_PATH — binaire Chromium, si Playwright n'utilise pas le sien
 *
 * ⚠ On capture la version Next, pas la page autonome de standalone/ :
 * next/font auto-héberge les trois polices, alors que la page autonome les
 * demande à Google Fonts et retombe sur Arial dès que le réseau est bloqué.
 */
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";

const URL = process.env.CAPTURE_URL ?? "http://localhost:3331";
const OUT = process.env.CAPTURE_OUT ?? "captures";

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});

/** Empêche le passage à WhatsApp de quitter la page en pleine capture. */
const stubOpen = `window.open = () => ({ focus(){}, closed:false });`;

/** Laisse l'amortissement de la caméra 3D et les apparitions DOM se stabiliser. */
const SETTLE = 2600;

async function newPage(opts) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(stubOpen);
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });
  // Les polices doivent être chargées avant toute capture, sinon les titres
  // sont photographiés en Arial.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2200);
  return { ctx, page };
}

async function toSection(page, id, offset = 0) {
  await page.evaluate(
    ([i, o]) => {
      const el = document.getElementById(i);
      window.scrollTo(0, el.offsetTop + o);
    },
    [id, offset]
  );
  await page.waitForTimeout(SETTLE);
}

const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}.png` });

/* ─────────────── DESKTOP ─────────────── */
{
  const { ctx, page } = await newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const vh = 900;

  await page.waitForTimeout(1200);
  await shot(page, "01-accueil");

  await toSection(page, "create", 260);
  await shot(page, "02-ce-que-je-cree");

  await toSection(page, "services", vh * 0.6);
  await shot(page, "03-service-01-sites-web");

  await toSection(page, "services", vh * 2.6);
  await shot(page, "04-service-03-cartes-digitales");

  await toSection(page, "services", vh * 4.6);
  await shot(page, "05-service-05-cv-portfolio");

  await toSection(page, "lab", 420);
  await shot(page, "06-laboratoire");

  await toSection(page, "process", 380);
  await shot(page, "07-processus");

  await toSection(page, "work", 520);
  await shot(page, "08-realisations");

  await toSection(page, "about", 220);
  await shot(page, "09-pour-qui");

  await toSection(page, "contact", 60);
  await shot(page, "10-contact");

  await toSection(page, "contact", 900);
  await shot(page, "11-formulaire-contact");

  /* ── Parcours de commande ── */
  await toSection(page, "services", vh * 0.6);
  await page.getByRole("button", { name: /Demander ce service/i }).first().click();
  await page.waitForTimeout(900);
  await shot(page, "12-commander-etape-1-vide");

  // Toutes les interactions sont limitées à la modale : le formulaire de
  // contact plus bas porte les mêmes libellés et matcherait aussi.
  const dlg = page.getByRole("dialog");

  await dlg.getByText("Standard", { exact: true }).click();
  await dlg.getByText("Sous 2 semaines", { exact: true }).click();
  await dlg
    .locator("#req-message")
    .fill(
      "Je lance une petite marque de cosmétiques. J'ai besoin d'un site vitrine avec une page produit, et d'un QR code à mettre sur le packaging."
    );
  await page.waitForTimeout(700);
  await shot(page, "13-commander-etape-1-remplie");

  await dlg.getByRole("button", { name: /Continuer/i }).click();
  await page.waitForTimeout(900);
  await dlg.locator("#req-name").fill("Camille Bertrand");
  await dlg.locator("#req-email").fill("camille.bertrand@exemple.fr");
  await page.waitForTimeout(700);
  await shot(page, "14-commander-etape-2");

  await dlg.getByRole("button", { name: /Envoyer la demande/i }).click();
  await page.waitForTimeout(1100);
  await shot(page, "15-commander-confirmation");

  await ctx.close();
}

/* ─────────────── MOBILE ─────────────── */
{
  const { ctx, page } = await newPage({ ...devices["iPhone 13"], deviceScaleFactor: 3 });
  const vh = 664;

  await page.waitForTimeout(1200);
  await shot(page, "16-mobile-accueil");

  await page.getByRole("button", { name: /Ouvrir le menu/i }).click();
  await page.waitForTimeout(1200);
  await shot(page, "17-mobile-menu");
  await page.getByRole("button", { name: /Fermer le menu/i }).click();
  await page.waitForTimeout(900);

  await toSection(page, "create", 300);
  await shot(page, "18-mobile-ce-que-je-cree");

  await toSection(page, "services", vh * 0.6);
  await shot(page, "19-mobile-service");

  await toSection(page, "work", 420);
  await shot(page, "20-mobile-realisations");

  await toSection(page, "contact", 40);
  await shot(page, "21-mobile-contact");

  await page.getByRole("button", { name: /Démarrer un projet/i }).first().click();
  await page.waitForTimeout(1000);
  const mdlg = page.getByRole("dialog");
  await mdlg.getByText("Standard", { exact: true }).click();
  await mdlg.getByText("Sous 2 semaines", { exact: true }).click();
  await mdlg
    .locator("#req-message")
    .fill("Je voudrais une carte de visite digitale et un QR code pour mon salon.");
  await page.waitForTimeout(700);
  await shot(page, "22-mobile-commander");

  await ctx.close();
}

await browser.close();
console.log(`22 captures générées dans ${OUT}/`);
