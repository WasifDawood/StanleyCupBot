const fetch = require('node-fetch');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const product_url = "https://www.stanley1913.com/products/adventure-quencher-travel-tumbler-30-oz?variant=40616580939903";

async function givePage() {
  const browser = await puppeteer.launch({
    executablePath: `C:/Program Files/Google/Chrome/Application/chrome.exe`, 
    headless: false
  }); //for Testing
  const page = await browser.newPage();
  return page;
  
}


async function addToCart(page) {

  
  await page.goto(product_url);
  
  await new Promise(r => setTimeout(r, 5000));

  let cookies = await page.cookies() // format this properly
  let cookieString = cookies
  .map((cookie) => `${cookie.name}=${cookie.value}`)
  .join("; ");
  cookieString = cookieString + ';'
  console.log("Cookies:", cookieString);

  let bondary = "----XXX"

  let response = await fetch("https://www.stanley1913.com/cart/add", {
    "headers": {
      "accept": "application/javascript",
      "accept-language": "en-US,en;q=0.9",
      "content-type": "multipart/form-data; boundary=----XXX",
      "priority": "u=1, i",
      "sec-ch-ua": "\"Google Chrome\";v=\"131\", \"Chromium\";v=\"131\", \"Not_A Brand\";v=\"24\"",
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": "\"Windows\"",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "x-requested-with": "XMLHttpRequest",
      "cookie": cookieString,
      "Referer": product_url,
      "Referrer-Policy": "strict-origin-when-cross-origin"
    },
    "body": "------XXX\r\nContent-Disposition: form-data; name=\"form_type\"\r\n\r\nproduct\r\n------XXX\r\nContent-Disposition: form-data; name=\"utf8\"\r\n\r\n✓\r\n------XXX\r\nContent-Disposition: form-data; name=\"id\"\r\n\r\n44559841656959\r\n------XXX\r\nContent-Disposition: form-data; name=\"properties[Shipping]\"\r\n\r\n\r\n------XXX\r\nContent-Disposition: form-data; name=\"product-id\"\r\n\r\n8160881279103\r\n------XXX\r\nContent-Disposition: form-data; name=\"section-id\"\r\n\r\ntemplate--17861515739263__4b86bc5c-f0d6-46d6-8684-1235f066332e\r\n------XXX\r\nContent-Disposition: form-data; name=\"quantity\"\r\n\r\n1\r\n------XXX\r\nContent-Disposition: form-data; name=\"sections\"\r\n\r\ncart-notification-product,cart-notification-button,cart-icon-bubble\r\n------XXX\r\nContent-Disposition: form-data; name=\"sections_url\"\r\n\r\n/products/clean-slate-quencher-h20-flowstate-tumbler-30-oz-soft-rain\r\n------XXX--\r\n",
    "method": "POST"
  });

   console.log("Add to cart response:", response.status);
  await page.goto("https://www.stanley1913.com/cart", { waitUntil: "networkidle2" });

  
}

async function checkOut() {
  
  //proceed to checkout
 var page = await givePage();
 await addToCart(page);
 console.log('done');

}
async function productInStock(link) {
  try {
    const response = await fetch(link.split("?")[0] + ".js");

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    return data.available ?? false;
  } catch (error) {
    console.error("Error checking stock: ", error.message);
    return false;
  }
}

async function fillOutBillingInfo(page) {
  await new Promise(r => setTimeout(r, 5000));
  await page.type("input[id='email']", 'wasifdawood6@gmail.com');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='TextField0']", 'Wasif');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='TextField1']", 'Dawood');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='shipping-address1']", '21 EDGEWOOD AVE');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='TextField4']", 'FARMINGVILLE');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='TextField5']", '11738');
  await new Promise(r => setTimeout(r, 1000));
  await page.type("input[id='TextField6']", '6318093321');

  //btn section 
  await new Promise(r => setTimeout(r, 2000));
  await page.waitForSelector("button[type='submit']");
  await new Promise(r => setTimeout(r, 2000));
  var continueToShipping2 = await page.waitForSelector("button[type='submit']");
  await continueToShipping2.click();
  await new Promise(r => setTimeout(r, 2000));
  continueToShipping2 = await page.waitForSelector("button[type='submit']");
  await continueToShipping2.click();
}

async function fillOutPaymentInfo(page) {

  await new Promise(r => setTimeout(r, 2000));
  await page.waitForSelector("iframe[title='Field container for: Card number']");
  let iframeCard = await page.$("iframe[title='Field container for: Card number']");
  let iframeCardContent = await iframeCard.contentFrame();
  await iframeCardContent.type("input[id='number']", "4246315382707911");


  let iframeExpiration = await page.$("iframe[title='Field container for: Expiration date (MM / YY)']");
  let iframeExpirationContent = await iframeExpiration.contentFrame();
  await iframeExpirationContent.type("input[id='expiry']", "10 / 25");

  let iframeCode = await page.$("iframe[title='Field container for: Security code']");
  let iframeCodeContent = await iframeCode.contentFrame();
  await iframeCodeContent.type("input[id='verification_value']", "211");

  const continueToPayment = await page.waitForSelector("button[type='submit']");
  await continueToPayment.click();
  console.log("Order was placed!");

}

checkOut();
