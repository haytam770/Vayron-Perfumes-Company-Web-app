from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import time
import logging

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# List of 10 users (dummy data)
users = [
    {"email": "oussama@gmail.com", "password": "oussama123"},
    {"email": "user2@example.com", "password": "password2"},
    {"email": "user3@example.com", "password": "password3"},
    {"email": "user4@example.com", "password": "password4"},
    {"email": "user5@example.com", "password": "password5"},
    {"email": "user6@example.com", "password": "password6"},
    {"email": "user7@example.com", "password": "password7"},
    {"email": "user8@example.com", "password": "password8"},
    {"email": "user9@example.com", "password": "password9"},
    {"email": "user10@example.com", "password": "password10"},
]

def main():
    # Set up Chrome driver with webdriver-manager
    service = Service(ChromeDriverManager().install())
    options = webdriver.ChromeOptions()
    options.add_argument("--start-maximized")  # Maximize window for better screenshots
    driver = webdriver.Chrome(service=service, options=options)

    try:
        for i, user in enumerate(users, start=1):
            try:
                logging.info(f"Starting test for user {i}: {user['email']}")

                # Navigate to the app homepage
                driver.get("http://localhost:3000")
                logging.info("Navigated to http://localhost:3000")

                # Wait for and click the Sign In button
                try:
                    sign_in_button = WebDriverWait(driver, 20).until(
                        EC.element_to_be_clickable((By.XPATH, "//button[contains(text(),'Sign In')]"))
                    )
                    sign_in_button.click()
                    logging.info("Clicked Sign In button")
                except Exception as e:
                    logging.error(f"Failed to click Sign In button for user {i}: {e}")
                    driver.save_screenshot(f"user_{i}_error_signin.png")
                    continue

                # Wait for email input field
                try:
                    email_input = WebDriverWait(driver, 20).until(
                        EC.element_to_be_clickable((By.XPATH, "//input[@id='email']"))
                    )
                    email_input.clear()
                    email_input.send_keys(user["email"])
                    logging.info(f"Entered email for user {i}")
                except Exception as e:
                    logging.error(f"Failed to enter email for user {i}: {e}")
                    driver.save_screenshot(f"user_{i}_error_email.png")
                    continue

                # Wait for password input field
                try:
                    password_input = WebDriverWait(driver, 20).until(
                        EC.element_to_be_clickable((By.XPATH, "//input[@id='password']"))
                    )
                    password_input.clear()
                    password_input.send_keys(user["password"])
                    logging.info(f"Entered password for user {i}")
                except Exception as e:
                    logging.error(f"Failed to enter password for user {i}: {e}")
                    driver.save_screenshot(f"user_{i}_error_password.png")
                    continue

                # Click the Sign In button
                try:
                    sign_in_button = WebDriverWait(driver, 20).until(
                        EC.element_to_be_clickable((By.XPATH, "//button[contains(text(),'Sign In')]"))
                    )
                    sign_in_button.click()
                    logging.info(f"Clicked Sign In button for user {i}")
                except Exception as e:
                    logging.error(f"Failed to click Sign In button for user {i}: {e}")
                    driver.save_screenshot(f"user_{i}_error_login.png")
                    continue

                # Wait for success element (Log Out button or dashboard indicator)
                try:
                    success_element = WebDriverWait(driver, 20).until(
                        EC.presence_of_element_located((By.XPATH, "//button[contains(text(),'Log Out') or contains(text(),'Logout')] | //div[contains(text(),'Dashboard') or contains(text(),'Welcome')] | //h1[contains(text(),'Dashboard')]"))
                    )
                    logging.info(f"Login successful for user {i}")

                    # Take screenshot after login
                    driver.save_screenshot(f"user_{i}_after_login.png")
                    logging.info(f"Screenshot taken for user {i} after login")

                    # Try to log out
                    try:
                        log_out_button = WebDriverWait(driver, 10).until(
                            EC.element_to_be_clickable((By.XPATH, "//button[contains(text(),'Log Out') or contains(text(),'Logout')]"))
                        )
                        log_out_button.click()
                        logging.info(f"Logged out for user {i}")
                        time.sleep(2)  # Wait for logout to complete
                    except Exception as e:
                        logging.warning(f"Could not find Log Out button for user {i}, refreshing page: {e}")
                        driver.refresh()
                        time.sleep(2)

                except Exception as e:
                    logging.error(f"Login failed for user {i}: {e}")
                    driver.save_screenshot(f"user_{i}_error_login_fail.png")
                    continue

            except Exception as e:
                logging.error(f"Unexpected error for user {i}: {e}")
                driver.save_screenshot(f"user_{i}_error_unexpected.png")
                continue

    finally:
        # Close the browser
        driver.quit()
        logging.info("Browser closed")

if __name__ == "__main__":
    main()
