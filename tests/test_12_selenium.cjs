const { Builder } = require('selenium-webdriver');
// Note: We only require the necessary modules.
// selenium-webdriver 4.x+ usually handles the driver setup automatically.

(async function simpleSeleniumTest() {
    console.log("🔵 Starting Selenium Browser...");
    
    // Build the browser driver using the most direct syntax
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        // 1. Navigate to your App
        console.log("👉 Navigating to Home Page...");
        await driver.get('http://localhost:3000'); // Ensure your app is running!

        // 2. Get the Page Title to prove the site loaded
        let title = await driver.getTitle();
        console.log(`✅ Page Title Found: "${title}"`);

        // 3. Success Message
        console.log("✅ Selenium Test Passed: Browser opened and site loaded successfully!");

    } catch (error) {
        // If it fails, log the full error message
        console.error("❌ Selenium Test Failed:", error.message);
    } finally {
        // 4. Close the browser automatically
        await driver.quit();
    }
})();