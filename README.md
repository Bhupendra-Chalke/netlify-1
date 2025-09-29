# Python Site-Wide QA Checker

This is a powerful Python script that automatically crawls an entire website and checks every page against a configurable QA checklist. It's designed to find common issues like broken links, incorrect content structures, and untranslated text across a whole site, saving significant manual testing time.

## Features

-   **Automated Crawler:** Starts at a given URL and systematically discovers and visits every internal page.
-   **Configurable QA Checks:** All checks are driven by a `config.json` file, so you can easily adapt the tool to your site's specific HTML structure without changing the code.
-   **Comprehensive Checklist:**
    -   **Link Health:** Checks for broken links (404s) and internal links that improperly open in a new window.
    -   **Content Structure:** Validates complex rules for specific sections (e.g., "We Recommend" must have 4 blocks, "Advice & Inspiration" must have 3).
    -   **Out of Stock:** Scans product sections and flags any items marked as out of stock.
    -   **Untranslated Text:** Searches the entire site for common translation placeholders (e.g., "[TBC]", "TRANSLATE").
-   **HTML Reporting:** Generates a clean, self-contained `report.html` file that summarizes all issues found, with collapsible sections for each page, making it easy to review and share the results.

---

## How to Use

### 1. Installation

First, you need to install the necessary Python libraries.

```bash
# Install the dependencies from requirements.txt
pip install -r requirements.txt
```

### 2. Configuration

This is the most important step. Before running the script, you must configure it for your website.

Open the `config.json` file and edit the values to match your site's structure.

-   `"startUrl"`: The full URL where the crawler should begin.
-   `"maxPages"`: A safety limit to control how many pages the crawler will visit.
-   `"selectors"`: This object contains all the CSS selectors the script uses to find elements on the page. **You must update these to match your site's HTML.**
    -   `"topNavLinks"`: Selects all links in the main navigation.
    -   `"footerLinks"`: Selects all links in the footer.
    -   `"weRecommendContainer"`: Selects the container of the "We Recommend" section.
    -   `"weRecommendBlocks"`: Selects the individual items inside the "We Recommend" section.
    -   `"inkFinder"`: A specific selector for the "Ink Finder" block.
    -   `"ourTopPicksItems"`: Selects product items in the "Our Top Picks" section.
    -   `"outOfStockIndicator"`: Selects the element that marks a product as out of stock.
    -   `"adviceInspirationContainer"`: Selects the container of the "ADVICE & INSPIRATION" section.
    -   `"adviceInspirationBlocks"`: Selects the individual items inside that section.
-   `"genericUntranslatedPattern"`: A regular expression for finding untranslated text. You can add more patterns using the `|` (OR) operator (e.g., `"\\[TBC\\]|TRANSLATE|PLACEHOLDER"`).

### 3. Running the Checker

Once the configuration is set, run the script from your terminal:

```bash
python site_checker.py
```

The script will print its progress in the console as it crawls and checks each page.

### 4. Viewing the Report

When the script is finished, it will generate a file named `report.html` in the same directory. Open this file in any web browser to see a full summary of all the issues found across the site.