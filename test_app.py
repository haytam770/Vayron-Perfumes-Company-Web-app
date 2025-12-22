from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
import time

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
driver.get("http://localhost:3000")

time.sleep(2)
driver.save_screenshot("homepage.png")

try:
    login_button = driver.find_element(By.XPATH, "//button[contains(text(), 'Login')]")
    print("Login button found!")
    login_button.screenshot("login_button.png")
except:
    print("Login button NOT found.")
    driver.save_screenshot("error.png")

driver.quit()
