# QA Tool - Browser Extension

This is a browser extension that provides a powerful tool to help with quality assurance (QA) testing on web pages. It injects a floating panel onto the current page with both generic and site-specific information for developers and testers.

## Features

The QA Tool provides the following checks in a clean, draggable, and collapsible interface:

### Site-Specific Checklist
*   **Link Health:**
    *   Checks Top Navigation and Footer links for `404` errors.
    *   Flags any internal e-commerce links that incorrectly open in a new window.
*   **Promotions & Content:**
    *   **"We Recommend" Section:** Validates that it has 4 blocks, the "Ink Finder" is first, and the header is in sentence case.
    *   **"Our Top Picks" Section:** Scans for and lists any products marked as "Out of Stock."
    *   **"ADVICE & INSPIRATION" Section:** Validates that it has exactly 3 blocks and a sentence-case header.
*   **General Page Health:**
    *   **Untranslated Text Finder:** Scans the page for common untranslated text placeholders (e.g., "[TBC]", "TRANSLATE") and provides a "Find" button to scroll to and highlight the issue.

### Generic Page Analysis
*   **Performance:** See the page load time.
*   **Headings:** View the document's heading structure (H1-H6).
*   **Images without Alt Text:** Lists all images missing an `alt` attribute.
*   **Meta Information:** Displays the page's title, meta description, and keywords.
*   **Cookies:** Shows any cookies associated with the current document.

---

## **IMPORTANT: Configuration**

For the **Site-Specific Checklist** features to work, you **must** configure the CSS selectors in the `content.js` file to match your website's HTML structure.

1.  Open the `content.js` file.
2.  At the top of the file, you will find a `SELECTORS` object.
3.  Update the placeholder values to be the correct CSS selectors for your site.

Here is a description of each selector:

| Selector Name                   | Description                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------- |
| `topNavLinks`                   | Selects all links within the main top navigation bar.                           |
| `footerLinks`                   | Selects all links within the page footer.                                       |
| `offerBlocks`                   | Selects the promotional offer blocks (used for counting, etc.).                 |
| `weRecommendContainer`          | Selects the main container element for the "We Recommend" section.              |
| `weRecommendBlocks`             | Selects the individual items/blocks within the "We Recommend" section.          |
| `inkFinder`                     | A specific selector for the "Ink Finder" block to check if it's the first item. |
| `ourTopPicksItems`              | Selects the product items within the "Our Top Picks" section.                   |
| `outOfStockIndicator`           | Selects the element inside a product item that indicates it is out of stock.    |
| `rangeExplorerLinks`            | Selects links within the "Range Explorer" section.                              |
| `adviceInspirationContainer`    | Selects the main container for the "ADVICE & INSPIRATION" section.              |
| `adviceInspirationBlocks`       | Selects the individual items/blocks within that section.                        |
| `genericUntranslatedPattern`    | A regular expression to find untranslated text. Adjust as needed.               |

---

## How to Install and Use

### Installation (for Chrome/Edge)

1.  **Download the Files:** Clone or download this repository to a permanent location on your computer.
2.  **Open Extensions Page:** Navigate to `chrome://extensions` (or `edge://extensions`).
3.  **Enable Developer Mode:** Turn on the "Developer mode" toggle.
4.  **Load the Extension:** Click **"Load unpacked"** and select the folder containing these files.
5.  **Pin the Extension:** Pin the "QA Tool" to your toolbar for easy access.

### How to Use

1.  **Navigate to a Webpage:** Go to the website you want to analyze.
2.  **Activate the Tool:** Click the QA Tool icon in your toolbar and then click the **"Analyze Page"** button.
3.  **Review the Panel:** The QA Tool panel will appear. You can drag it by its header and expand/collapse the sections to see the results.