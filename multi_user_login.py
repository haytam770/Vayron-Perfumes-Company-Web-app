from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from webdriver_manager.chrome import ChromeDriverManager
import time

users = [
    {"email":"user1@example.com","password":"password1"},
    {"email":"user2@example.com","password":"password2"},
    # add all 10 users here
]

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
driver.get("http://localhost:3000")
time.sleep(2)

for i, user in enumerate(users,1):
    try:
        driver.find_element(By.XPATH, "//button[text()='Sign In']").click()
        time.sleep(1)
        driver.find_element(By.NAME,"email").send_keys(user["email"])
        driver.find_element(By.NAME,"password").send_keys(user["password"])
        driver.find_element(By.XPATH, "//button[text()='Log In']").click()
        time.sleep(2)
        driver.save_screenshot(f"user_{i}_after_login.png")
        driver.get("http://localhost:3000")
        time.sleep(1)
    except Exception as e:
        print(f"User {i} error:", e)
        driver.save_screenshot(f"user_{i}_error.png")
driver.quit()
