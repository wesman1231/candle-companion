import os
from dotenv import load_dotenv
from playwright.sync_api import sync_playwright
from seleniumbase import sb_cdp
import psycopg
import random
import time
import valkey

load_dotenv() 

v = valkey.Valkey()
print(v.ping())



dbName = os.getenv("DB_NAME")
dbUser = os.getenv("DB_USER")
dbPassword = os.getenv("DB_PASSWORD")
proxyUser = os.getenv("PROXY_USER")
proxyPassword = os.getenv("PROXY_PASSWORD")
proxyHost = os.getenv("PROXY_HOST")
proxyPort = os.getenv("PROXY_PORT")
wait_time = random.uniform(5, 12)

def getLinks(page):
    candlesContainer = page.locator(".sf-product-list-page")

    candles = candlesContainer.locator(".product-tile-container").locator("a").all()

    links = []
    for candle in candles:
        link = candle.get_attribute("href")
        links.append(link)
        

    print(links)
    return links

def getCandleName(page):
    try:
        candleName = page.locator(".chakra-heading").first.inner_text().lower()
        print(candleName)
        return candleName
    except:
        print("no candle name found")
        return None


def getCandleImage(page):
    try:
        candleImage = page.get_attribute('[aria-label="Product Image"]', "src",)
        print(candleImage)
        return candleImage
    except:
        print("no candle image found")
        return None


def getCandleFragrances(page):
    fragranceTextArray = page.locator('[class*="1mhvfii"] div.css-0').evaluate_all("""
                elements => elements.map(el => {
                return Array.from(el.childNodes)
                .filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.textContent.trim())
            })
            """)

    rawFragranceText = []
    for frag_group in fragranceTextArray:
        if frag_group:  # Check array is not empty
            split = frag_group[0].split(",")
            for item in split:
                if item.strip():
                    rawFragranceText.append(item.strip())

    print(f"Fragrances: {rawFragranceText}")
    fragranceText = [fragrance.lower() for fragrance in rawFragranceText]
    return fragranceText

def getCandleURL(page):
    candleURL = page.url
    print(candleURL)
    return candleURL
     
def saveCandleData(candleName, candleThumbnail, fragrances, candleURL):
    with conn.transaction():
        insertCandle = """
            INSERT INTO candles (candle_name, candle_thumbnail, candle_brand, candle_url) 
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (candle_name) DO UPDATE
            SET candle_name = EXCLUDED.candle_name
            RETURNING candle_id;
        """
        cur.execute(insertCandle, (candleName, candleThumbnail, "yankee", candleURL))
        candleId = cur.fetchone()[0]

        upsertFragrance = """
            INSERT INTO fragrances (fragrance_name) 
            VALUES (%s) 
            ON CONFLICT (fragrance_name) DO UPDATE 
            SET fragrance_name = EXCLUDED.fragrance_name 
            RETURNING fragrance_id;
        """

        junctionInsert = """
            INSERT INTO candles_fragrances (candle_id, fragrance_id) 
            VALUES (%s, %s)
            ON CONFLICT DO NOTHING;
        """

        for fragrance in set(fragrances):
            cur.execute(upsertFragrance, (fragrance,))
            fragranceID = cur.fetchone()[0]
            cur.execute(junctionInsert, (candleId, fragranceID))

        

 
def scrapeCandles(links):
    for link in links:
        newPage = browser.contexts[0].new_page()
        try:
            newPage.goto(f"https://www.yankeecandle.com{link}", wait_until="domcontentloaded", timeout=60000)
            time.sleep(wait_time)
            
            candle_name = getCandleName(newPage)
            if candle_name is None:
                print("No candle name found. Moving to next candle.")
                continue

            with conn.transaction():
                cur.execute(
                    """
                    SELECT EXISTS (
                        SELECT 1 
                        FROM candles 
                        WHERE candle_name = %s
                    );
                    """,
                    (candle_name,)
                )
                if cur.fetchone()[0]:
                    print("Existing candle found. Moving to next candle.")
                    continue

            candle_img = getCandleImage(newPage)
            fragrances = getCandleFragrances(newPage)
            candle_url = getCandleURL(newPage)
            
            saveCandleData(candle_name, candle_img, fragrances, candle_url)
        finally:
            newPage.close()



sb = sb_cdp.Chrome(use_chromium=True)
sb.goto("https://www.yankeecandle.com/yankee-candle/candles/", proxy=f"{proxyUser}:{proxyPassword}@{proxyHost}:{proxyPort}")
endpoint_url = sb.get_endpoint_url()
with psycopg.connect(f"host=127.0.0.1 dbname={dbName} user={dbUser} password={dbPassword}") as conn:
    with conn.cursor() as cur:
        with sync_playwright() as p:
            browser = p.chromium.connect_over_cdp(endpoint_url)
            page = browser.contexts[0].pages[0]
            page.wait_for_timeout(5000)
            page.keyboard.press("Escape")
            while True:
                scrapeCandles(getLinks(page))
                nextButton = page.locator('[aria-label="Next Page"]').first
                if nextButton.is_enabled():
                    nextButton.click()
                    page.wait_for_timeout(5000)
                    page.keyboard.press("Escape")
                else:
                    v.delete('candle_filters')
                    print("Scraping complete.")
                    break
                