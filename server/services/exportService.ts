import puppeteer from "puppeteer";
import { PresentationData } from "@shared/schema";

export function generateRevealJsHtml(presentationData: PresentationData): string {
  const { title, subtitle, theme, slides } = presentationData;
  
  const slidesHtml = slides.map(slide => `
    <section>
      <h2>${slide.title}</h2>
      <ul>
        ${slide.bullets.map(bullet => `<li>${bullet}</li>`).join('')}
      </ul>
      <aside class="notes">
        ${slide.notes}
      </aside>
    </section>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4.6.1/dist/reveal.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/reveal.js@4.6.1/dist/theme/${theme}.css">
  <style>
    .reveal .slides section {
      text-align: left;
    }
    .reveal h1, .reveal h2, .reveal h3 {
      text-align: center;
    }
    .reveal ul {
      display: block;
      margin-left: 1em;
    }
  </style>
</head>
<body>
  <div class="reveal">
    <div class="slides">
      <section>
        <h1>${title}</h1>
        ${subtitle ? `<h3>${subtitle}</h3>` : ''}
      </section>
      ${slidesHtml}
    </div>
  </div>
  
  <script src="https://cdn.jsdelivr.net/npm/reveal.js@4.6.1/dist/reveal.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/reveal.js@4.6.1/plugin/notes/notes.js"></script>
  <script>
    Reveal.initialize({
      plugins: [RevealNotes],
      hash: true,
      controls: true,
      progress: true,
      center: true,
      transition: 'slide'
    });
  </script>
</body>
</html>`;
}

export async function generatePdfFromHtml(htmlContent: string): Promise<Buffer> {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '1cm',
        right: '1cm',
        bottom: '1cm',
        left: '1cm'
      }
    });
    
    return Buffer.from(pdf);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
