// import { Builder, By, Key, ThenableWebDriver } from 'selenium-webdriver'
// import assert from 'assert'

// class BasePage {
//   driver: ThenableWebDriver

//   constructor(driver: ThenableWebDriver) {
//     this.driver = driver

//   }
//   async getPageByUrl(url: string) {
//     await this.driver.get(url)
//   }
// }

// export class LoginPage extends BasePage {

//   async login(user: string, pw: string) {
//     await this.driver.get("http://localhost:5173/login")
//     await this.driver.manage().window().setRect({ width: 1728, height: 991 })
//     {
//       const element = await this.driver.findElement(By.css(".MuiButton-root"))
//       await this.driver.actions({ bridge: true }).move(element).perform()
//     }
//     await this.driver.findElement(By.css(".MuiButton-root")).click()
//     await this.driver.findElement(By.id("userNameInput")).sendKeys(user)
//     await this.driver.findElement(By.id("userNameInput")).sendKeys(Key.ENTER)
//     await this.driver.findElement(By.id("passwordInput")).sendKeys(pw)
//     await this.driver.findElement(By.id("passwordInput")).sendKeys(Key.ENTER)
    
//     await this.driver.get("http://localhost:5173/")

//     let landingPageTitle = await this.driver.getTitle();

//     assert.equal("ET", landingPageTitle)
//   }

//   async logout() {
//     await this.driver.get("http://localhost:5173/Overview"
//     )

//     await this.driver.findElement(By.css(".MuiAvatar-img")).click()
//     {
//       const element = await this.driver.findElement(By.css(".MuiButtonBase-root:nth-child(2) > .MuiButtonBase-root"))
//       await this.driver.actions({ bridge: true }).move(element).perform()
//     }
//     {
//       const element = await this.driver.findElement(By.css(".MuiButtonBase-root:nth-child(3) > .MuiButtonBase-root"))
//       await this.driver.actions({ bridge: true }).move(element).perform()
//     }
//     {
//       const element = await this.driver.findElement(By.css(".MuiButtonBase-root:nth-child(2) > .MuiButtonBase-root"))
//       await this.driver.actions({ bridge: true }).move(element).perform()
//     }
//     await this.driver.findElement(By.css(".MuiButtonBase-root:nth-child(2) > .MuiButtonBase-root")).click()

//   }

// }
