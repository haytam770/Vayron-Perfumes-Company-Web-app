from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from webdriver_manager.chrome import ChromeDriverManager
import time

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
driver.get("http://localhost:3000")
time.sleep(2)

try:
    sign_in_btn = driver.find_element(By.XPATH, "//button[text()='Sign In']")
    sign_in_btn.screenshot("sign_in_button.png")
    sign_in_btn.click()
    time.sleep(1)
    username_input = driver.find_element(By.NAME, "email")
    password_input = driver.find_element(By.NAME, "password")
    username_input.send_keys("your_email@example.com")
    password_input.send_keys("your_password")
    login_btn = driver.find_element(By.XPATH, "//button[text()='Log In']")
    login_btn.screenshot("login_button_final.png")
    login_btn.click()
    time.sleep(2)
    driver.save_screenshot("after_login.png")
except Exception as e:
    print("Error:", e)
    driver.save_screenshot("error.png")
driver.quit()
