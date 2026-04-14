import puppeteer from 'puppeteer';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import path from 'path';

// Rutas a capturar
const routesToCapture = [
    { url: '/', filename: 'pragma-landing-hero.png' },
    { url: '/', filename: 'pragma-landing-simulator.png', selector: '#simulator', offsetY: -50 },
    { url: '/', filename: 'pragma-landing-valuacion.png', selector: '#valuation-engine', offsetY: -50 },
    { url: '/dashmock', filename: 'pragma-dashboard-hero.png' },
    { url: '/dashmock', filename: 'pragma-dashboard-charts.png', offsetY: 320 },
    { url: '/dashmock', filename: 'pragma-dashboard-assets.png', selector: '#tour-asset-breakdown', offsetY: -20 },
    { url: '/dashmock', filename: 'pragma-dashboard-analysis.png', selector: '#tour-analysis-section', offsetY: -20 },
    { url: '/dashmock/analysis', filename: 'pragma-upsell-analysis.png' },
    { url: '/dashmock/transactions', filename: 'pragma-upsell-history.png' },
    { url: '/contact', filename: 'pragma-contact-mockup.png' }
];

const captureDir = path.resolve('Z-captures');
if (!existsSync(captureDir)) {
    mkdirSync(captureDir, { recursive: true });
}

(async () => {
    console.log('🚀 Iniciando Puppeteer para capturar PRAGMA.investments...');
    const browser = await puppeteer.launch({
        headless: "new"
    });

    try {
        for (const route of routesToCapture) {
            console.log(`\n📸 Procesando ruta: ${route.url} (${route.filename})`);
            const page = await browser.newPage();
            // Resoluciones estándar de Laptop (1440x900)
            await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 }); // High DPI para máxima calidad

            console.log(`🌐 Navegando a http://localhost:3000${route.url} ...`);
            await page.goto(`http://localhost:3000${route.url}`, { waitUntil: 'networkidle0', timeout: 30000 });

            // Inyectar CSS directamente para forzar la ocultación del cartelito de Next.js
            await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });

            // Scroll si está especificado
            if (route.selector) {
                console.log(`🔽 Scrolleando hasta el selector: ${route.selector}`);
                await page.evaluate(({ selector, offsetY }) => {
                    const el = document.querySelector(selector);
                    if (el) {
                        const y = el.getBoundingClientRect().top + window.scrollY + (offsetY || 0);
                        window.scrollTo({ top: y, behavior: 'instant' });
                    }
                }, { selector: route.selector, offsetY: route.offsetY });
            }

            // Pequeño delay adicional para animaciones
            await new Promise(r => setTimeout(r, 2000));

            const rawScreenshotPath = path.resolve(captureDir, `raw-${route.filename}`);
            console.log('📸 Tomando captura cruda...');
            await page.screenshot({ path: rawScreenshotPath });
            await page.close();

            // Crear el archivo HTML con el diseño premium
            const htmlTemplate = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Mockup</title>
          <style>
              body {
                  margin: 0;
                  padding: 0;
                  width: 1920px;
                  height: 1280px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  /* Hermoso Gradiente estilo PRAGMA.investments (Azul a Esmeralda oscuro) */
                  background: linear-gradient(135deg, #020617 0%, #0f172a 25%, #064e3b 75%, #022c22 100%);
              }
              .mockup-container {
                  position: relative;
                  width: 1540px; /* 1440 original + 100 de margen/decoración */
                  height: auto;
                  border-radius: 16px;
                  background: #09090b; /* Zinc 950 base */
                  box-shadow: 
                      0 0 0 1px rgba(255,255,255,0.05),
                      0 40px 80px -20px rgba(0, 0, 0, 0.8),
                      0 20px 40px -10px rgba(0, 0, 0, 0.6);
                  overflow: hidden;
                  display: flex;
                  flex-direction: column;
                  transform: scale(0.95);
              }
              .title-bar {
                  height: 38px;
                  background: #18181b; /* Zinc 900 */
                  border-bottom: 1px solid rgba(255,255,255,0.05);
                  display: flex;
                  align-items: center;
                  padding: 0 16px;
                  gap: 8px;
              }
              .dot {
                  width: 12px;
                  height: 12px;
                  border-radius: 50%;
              }
              .dot.red { background: #ef4444; }
              .dot.yellow { background: #f59e0b; }
              .dot.green { background: #10b981; }
              
              .search-bar {
                  flex: 1;
                  display: flex;
                  justify-content: center;
                  opacity: 0.6;
              }
              .search-bar-inner {
                  width: 300px;
                  height: 24px;
                  background: #27272a;
                  border-radius: 6px;
              }
              .content {
                  width: 100%;
                  display: flex;
                  align-items: flex-start;
                  justify-content: center;
              }
              img {
                  width: 1440px;
                  height: auto;
                  display: block;
              }
          </style>
      </head>
      <body>
          <div class="mockup-container">
              <div class="title-bar">
                  <div class="dot red"></div>
                  <div class="dot yellow"></div>
                  <div class="dot green"></div>
                  <div class="search-bar">
                      <div class="search-bar-inner"></div>
                  </div>
              </div>
              <div class="content">
                  <img src="file://${rawScreenshotPath.replace(/\\/g, '/')}" alt="Raw Screenshot" />
              </div>
          </div>
      </body>
      </html>
    `;

            const htmlPath = path.resolve(captureDir, `mockup-${route.filename}.html`);
            writeFileSync(htmlPath, htmlTemplate);

            console.log(`✨ Renderizando mockup final en 1920x1280 para ${route.url}...`);
            const mockupPage = await browser.newPage();
            await mockupPage.setViewport({ width: 1920, height: 1280, deviceScaleFactor: 2 });

            await mockupPage.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });

            const finalPath = path.resolve(captureDir, route.filename);
            await mockupPage.screenshot({ path: finalPath });

            console.log(`✅ ¡Éxito! Imagen guardada en: ${finalPath}`);
            await mockupPage.close();

            // Limpieza
            unlinkSync(rawScreenshotPath);
            unlinkSync(htmlPath);
        }
    } catch (err) {
        console.error('❌ Error capturando:', err);
    } finally {
        await browser.close();
    }
})();

