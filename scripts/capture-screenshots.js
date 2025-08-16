const puppeteer = require('puppeteer');
const path = require('path');

async function captureScreenshots() {
  let browser;
  
  try {
    console.log('🚀 Starting browser for screenshot capture...');
    
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor'
      ]
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 800 });
    
    const baseUrl = 'http://localhost:5000';
    const screenshotDir = path.join(__dirname, '..', 'screenshots');
    
    // Homepage screenshot
    console.log('📸 Capturing homepage...');
    await page.goto(baseUrl, { waitUntil: 'networkidle0' });
    await page.waitForTimeout(3000); // Wait for animations
    await page.screenshot({ 
      path: path.join(screenshotDir, 'homepage.png'),
      fullPage: true 
    });
    
    // How-to page screenshot
    console.log('📸 Capturing how-to page...');
    await page.goto(`${baseUrl}/how-to`, { waitUntil: 'networkidle0' });
    await page.waitForTimeout(3000); // Wait for animations
    await page.screenshot({ 
      path: path.join(screenshotDir, 'howto.png'),
      fullPage: true 
    });
    
    // Simulate processing page (if available)
    console.log('📸 Attempting to capture processing page...');
    try {
      // Try to navigate to a job page (this might not exist without a real job)
      await page.goto(`${baseUrl}/job/demo`, { waitUntil: 'networkidle0', timeout: 5000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ 
        path: path.join(screenshotDir, 'processing.png'),
        fullPage: true 
      });
    } catch (error) {
      console.log('⚠️ Processing page not available (expected for demo)');
    }
    
    console.log('✅ Screenshots captured successfully!');
    
  } catch (error) {
    console.error('❌ Screenshot capture failed:', error.message);
    
    // Provide fallback instructions
    console.log('\n📝 Manual screenshot instructions:');
    console.log('1. Open http://localhost:5000 in your browser');
    console.log('2. Use browser developer tools or screenshot tools');
    console.log('3. Capture screenshots of:');
    console.log('   - Homepage (/)');
    console.log('   - How-to page (/how-to)');
    console.log('   - Processing page (after submitting audio)');
    console.log('   - Results page (after processing completes)');
    
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run if called directly
if (require.main === module) {
  captureScreenshots();
}

module.exports = { captureScreenshots };