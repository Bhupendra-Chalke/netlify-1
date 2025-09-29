import requests
from bs4 import BeautifulSoup
import json
from urllib.parse import urljoin, urlparse
from collections import deque

# Global session for performance
SESSION = requests.Session()
SESSION.headers.update({'User-Agent': 'Jules-Site-Checker/1.0'})

# Placeholder for configuration
CONFIG = {}

def load_config(path='config.json'):
    """Loads the configuration file."""
    global CONFIG
    print(f"Loading configuration from {path}...")
    try:
        with open(path, 'r') as f:
            CONFIG = json.load(f)
        print("Configuration loaded successfully.")
    except FileNotFoundError:
        print(f"Error: Configuration file not found at {path}. Exiting.")
        exit(1)
    except json.JSONDecodeError:
        print(f"Error: Could not decode JSON from {path}. Please check its format. Exiting.")
        exit(1)

def crawl_site(start_url, max_pages=100):
    """
    Crawls the website starting from the given URL.
    Returns a dictionary of visited pages and their content.
    """
    print(f"Starting crawl at {start_url}...")

    domain_name = urlparse(start_url).netloc
    urls_to_visit = deque([start_url])
    visited_urls = set()
    pages_content = {}

    session = requests.Session()
    session.headers.update({'User-Agent': 'Jules-Site-Checker/1.0'})

    while urls_to_visit and len(visited_urls) < max_pages:
        current_url = urls_to_visit.popleft()

        if current_url in visited_urls:
            continue

        print(f"Crawling: {current_url}")
        visited_urls.add(current_url)

        try:
            response = session.get(current_url, timeout=10)
            response.raise_for_status()

            if 'text/html' not in response.headers.get('Content-Type', ''):
                print(f"  -> Skipping non-HTML content at {current_url}")
                continue

            pages_content[current_url] = response.text
            soup = BeautifulSoup(response.text, 'lxml')

            for link in soup.find_all('a', href=True):
                absolute_link = urljoin(current_url, link['href'])
                parsed_link = urlparse(absolute_link)
                clean_link = parsed_link._replace(fragment='').geturl()

                if urlparse(clean_link).netloc == domain_name and clean_link not in visited_urls:
                    urls_to_visit.append(clean_link)

        except requests.exceptions.RequestException as e:
            print(f"  -> Failed to fetch {current_url}: {e}")

    print(f"\nCrawling complete. Found {len(pages_content)} pages.")
    return pages_content

def is_sentence_case(text):
    """Checks if a string is in sentence case."""
    if not text:
        return True
    return text[0].isupper() and text[1:].islower()

def check_link_health(soup, page_url):
    """Checks all links on the page for 404s and new tab targets."""
    issues = {'broken': [], 'new_window': []}
    domain_name = urlparse(page_url).netloc

    for link in soup.find_all('a', href=True):
        href = link['href']
        if not href or href.startswith(('javascript:', 'mailto:', '#')):
            continue

        absolute_link = urljoin(page_url, href)

        # Check for new window target on internal links
        if link.get('target') == '_blank' and urlparse(absolute_link).netloc == domain_name:
            issues['new_window'].append(absolute_link)

        # Check link status
        try:
            res = SESSION.head(absolute_link, timeout=5, allow_redirects=True)
            if not res.ok:
                issues['broken'].append(f"{absolute_link} (Status: {res.status_code})")
        except requests.exceptions.RequestException as e:
            issues['broken'].append(f"{absolute_link} (Error: {type(e).__name__})")

    return issues

def check_content_structure(soup):
    """Checks for content rules like 'We Recommend' and 'Advice' sections."""
    issues = {'we_recommend': [], 'oos_items': [], 'advice': []}

    # Check "We Recommend"
    we_rec_container = soup.select_one(CONFIG['selectors']['weRecommendContainer'])
    if we_rec_container:
        blocks = we_rec_container.select(CONFIG['selectors']['weRecommendBlocks'])
        if len(blocks) != 4:
            issues['we_recommend'].append(f"Found {len(blocks)} blocks, expected 4.")
        if not blocks or not blocks[0].select_one(CONFIG['selectors']['inkFinder']):
            issues['we_recommend'].append("Ink Finder is not the first block.")
        header = we_rec_container.select_one('h2, h3')
        if header and not is_sentence_case(header.text.strip()):
            issues['we_recommend'].append(f"Header '{header.text.strip()}' is not in sentence case.")

    # Check "Our Top Picks" for OOS
    top_picks_items = soup.select(CONFIG['selectors']['ourTopPicksItems'])
    for item in top_picks_items:
        if item.select_one(CONFIG['selectors']['outOfStockIndicator']):
            product_title = item.select_one('.product-title') # A sensible default
            issues['oos_items'].append(product_title.text.strip() if product_title else "An item")

    # Check "Advice & Inspiration"
    advice_container = soup.select_one(CONFIG['selectors']['adviceInspirationContainer'])
    if advice_container:
        blocks = advice_container.select(CONFIG['selectors']['adviceInspirationBlocks'])
        if len(blocks) != 3:
            issues['advice'].append(f"Found {len(blocks)} blocks, expected 3.")
        header = advice_container.select_one('h2, h3')
        if header and not is_sentence_case(header.text.strip()):
            issues['advice'].append(f"Header '{header.text.strip()}' is not in sentence case.")

    return issues

def check_generic_issues(soup):
    """Checks for generic issues like untranslated text."""
    issues = {'untranslated': []}

    # Check for untranslated text
    pattern = CONFIG.get('genericUntranslatedPattern', r'\[TBC\]|TRANSLATE')
    text_nodes = soup.find_all(string=True)
    for node in text_nodes:
        if node.parent.name in ['script', 'style']:
            continue
        import re
        if re.search(pattern, node, re.IGNORECASE):
            issues['untranslated'].append(f"Found pattern match in: '{node.strip()[:100]}...'")

    return issues

def check_page(url, content):
    """Runs all QA checks on a single page."""
    print(f"Checking page: {url}...")
    if not content:
        return None

    soup = BeautifulSoup(content, 'lxml')
    page_issues = {}

    link_issues = check_link_health(soup, url)
    content_issues = check_content_structure(soup)
    generic_issues = check_generic_issues(soup)

    # Aggregate all issues
    all_issues = {**link_issues, **content_issues, **generic_issues}

    # Only return a result if there are issues to report
    if any(all_issues.values()):
        return {'url': url, 'issues': all_issues}

    return None

def generate_report(results, total_pages_scanned):
    """Generates an HTML report from the results."""
    print("Generating report...")

    if not results:
        report_body = "<h1>Site QA Report</h1><p style='color: green; font-size: 1.2em;'>✔ No issues found across all scanned pages.</p>"
    else:
        report_body = f"""
        <h1>Site QA Report</h1>
        <p>Scanned {total_pages_scanned} pages and found issues on {len(results)} pages.</p>
        """

        issue_details = ""
        for result in results:
            url = result['url']
            issues = result['issues']

            issue_details += f"<details><summary><h3>Issues on: {url}</h3></summary><ul>"

            if issues.get('broken'):
                issue_details += "<li><h4>Broken Links:</h4><ul>"
                for item in issues['broken']:
                    issue_details += f"<li>{item}</li>"
                issue_details += "</ul></li>"

            if issues.get('new_window'):
                issue_details += "<li><h4>Internal Links Opening in New Window:</h4><ul>"
                for item in issues['new_window']:
                    issue_details += f"<li>{item}</li>"
                issue_details += "</ul></li>"

            if issues.get('we_recommend'):
                issue_details += "<li><h4>'We Recommend' Section Issues:</h4><ul>"
                for item in issues['we_recommend']:
                    issue_details += f"<li>{item}</li>"
                issue_details += "</ul></li>"

            if issues.get('oos_items'):
                issue_details += "<li><h4>Out of Stock Items in 'Top Picks':</h4><ul>"
                for item in issues['oos_items']:
                    issue_details += f"<li>{item}</li>"
                issue_details += "</ul></li>"

            if issues.get('advice'):
                issue_details += "<li><h4>'Advice & Inspiration' Section Issues:</h4><ul>"
                for item in issues['advice']:
                    issue_details += f"<li>{item}</li>"
                issue_details += "</ul></li>"

            if issues.get('untranslated'):
                issue_details += "<li><h4>Potential Untranslated Text:</h4><ul>"
                for item in issues['untranslated']:
                    issue_details += f"<li><code>{item}</code></li>"
                issue_details += "</ul></li>"

            issue_details += "</ul></details><hr>"

        report_body += issue_details

    html_template = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Site QA Report</title>
        <style>
            body {{ font-family: sans-serif; line-height: 1.6; padding: 20px; }}
            h1, h2, h3, h4 {{ color: #333; }}
            details {{ border: 1px solid #ccc; border-radius: 5px; margin-bottom: 10px; padding: 10px; }}
            summary {{ font-weight: bold; cursor: pointer; }}
            ul {{ list-style-type: disc; margin-left: 20px; }}
            li {{ margin-bottom: 5px; }}
            code {{ background-color: #f4f4f4; padding: 2px 5px; border-radius: 3px; }}
            hr {{ border: 0; border-top: 1px solid #eee; margin: 20px 0; }}
        </style>
    </head>
    <body>
        {report_body}
    </body>
    </html>
    """

    with open('report.html', 'w', encoding='utf-8') as f:
        f.write(html_template)

    print("Report 'report.html' generated successfully.")

def main():
    """Main function to run the site checker."""
    load_config()

    start_url = CONFIG.get("startUrl")
    if not start_url:
        print("Error: 'startUrl' not found in config.json. Exiting.")
        exit(1)

    max_pages = CONFIG.get("maxPages", 100)

    pages_to_check = crawl_site(start_url, max_pages)

    all_results = []
    for url, content in pages_to_check.items():
        page_results = check_page(url, content)
        if page_results:
            all_results.append(page_results)

    generate_report(all_results, len(pages_to_check))

    print("Site walk and check complete.")

if __name__ == "__main__":
    main()