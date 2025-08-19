import { chromium } from 'playwright';
import crypto from 'crypto';

/**
 * Scans a web page at a given URL, extracts information from all visible elements,
 * and returns a structured list of those elements.
 *
 * @param {string} url The URL of the page to scan.
 * @param {string} itemId The id of item to save page data
 * @returns {Promise<Array<Object>>} A promise that resolves to an array of element objects.
 */
export async function scanPage(url) {
  console.log("started scanning page...");
  let browser;
  try {
    // Launch browser in headless mode for performance and efficiency.
    // headless: true is the default, but we'll be explicit for clarity.
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Set a timeout for page navigation to prevent hanging indefinitely.
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    const html = page.content();

    // Use page.evaluate to run code inside the browser's context.
    const elements = await page.evaluate(() => {
      // --- Helper function to generate a correct XPath for an element ---
      // This is a non-recursive implementation that is more reliable and avoids
      // potential stack overflow errors on deeply nested DOM structures.
      function getElementXPath(element) {
        if (!element) return '';
        if (element.id) return `//*[@id="${element.id}"]`;

        let xpath = '';
        let currentElement = element;
        while (currentElement && currentElement.nodeType === Node.ELEMENT_NODE) {
          let segment = currentElement.tagName.toLowerCase();
          let siblingCount = 1;
          let hasSibling = false;
          const siblings = currentElement.parentNode.children;

          for (const sibling of siblings) {
            if (sibling.tagName === currentElement.tagName) {
              hasSibling = true;
            }
          }

          if (hasSibling) {
            let index = 1;
            for (const sibling of siblings) {
              if (sibling === currentElement) break;
              if (sibling.tagName === currentElement.tagName) {
                index++;
              }
            }
            segment += `[${index}]`;
          }

          xpath = `/${segment}${xpath}`;
          currentElement = currentElement.parentNode;
        }
        console.log("finished page scan.");
        return xpath;
      }

      // --- Main logic to collect and filter visible elements ---
      const allElements = Array.from(document.querySelectorAll('*'));
      const visibleElements = allElements.filter(el => {
        // A simple check to quickly filter out elements not in the document flow.
        if (el.offsetParent === null) {
            return false;
        }
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          style.visibility !== 'hidden' &&
          style.display !== 'none' &&
          rect.width > 0 &&
          rect.height > 0 &&
          el.tagName.toLowerCase() !== 'script' &&
          el.tagName.toLowerCase() !== 'style'
        );
      });

      // --- Map visible elements to a structured object ---
      return visibleElements.map(el => ({
        tag: el.tagName.toLowerCase(),
        id: el.id || null,
        name: el.getAttribute('name') || null,
        type: el.getAttribute('type') || null,
        role: el.getAttribute('role') || null,
        placeholder: el.getAttribute('placeholder') || null,
        // Check for 'labels' attribute and get innerText from the first label
        label: el.labels?.length > 0 ? el.labels[0].innerText?.trim() : null,
        ariaLabel: el.getAttribute('aria-label') || null,
        dataTestId: el.getAttribute('data-testid') || null, // A common attribute for test automation
        text: el.innerText?.trim() || null,
        classList: Array.from(el.classList),
        xpath: getElementXPath(el),
      }));
    });

    return {html, elements, hash: hashElements(elements), scannedAt: new Date()};

  } catch (error) {
    console.error(`An error occurred while scanning the page: ${error.message}`);
    // Return an empty array on error so the calling function doesn't crash.
    return [];
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

function hashElements(elements) {
  // normalize by removing dynamic fields
  const cleaned = elements.map(el => ({
    tag: el.tag,
    role: el.role,
    name: el.name,
    type: el.type,
    placeholder: el.placeholder,
    label: el.label,
    ariaLabel: el.ariaLabel,
    text: el.text ? el.text.slice(0, 50) : null // truncate long texts
  }));

  return crypto.createHash("sha256").update(JSON.stringify(cleaned)).digest("hex");
}



export async function getPageHtml(url) {
  let browser;
  try {
    // Launch a new Chromium browser instance in headless mode for efficiency.
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();


    // Navigate to the specified URL.
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Get the full HTML content of the page.
    return await page.content();
  } catch (error) {
    console.error(`An error occurred while fetching the page HTML: ${error.message}`);
    return null;
  } finally {
    // Ensure the browser is always closed, even if an error occurred.
    if (browser) {
      await browser.close();
    }
  }
}
