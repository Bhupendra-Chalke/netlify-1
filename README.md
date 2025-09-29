# QA Tool - Browser Extension

This is a browser extension that provides a simple but powerful tool to help with quality assurance (QA) testing on web pages. It injects a floating panel onto the current page with useful information for developers and testers.

## Features

The QA Tool provides the following information in a clean, draggable, and collapsible interface:

-   **Performance:** See the page load time.
-   **Headings:** View the document's heading structure (H1-H6) to check for semantic correctness.
-   **Images without Alt Text:** Lists all images that are missing an `alt` attribute or have an empty one, which is crucial for accessibility.
-   **Meta Information:** Displays the page's title, meta description, and meta keywords.
-   **Cookies:** Shows any cookies associated with the current document.

## How to Install and Use

Since this is an unpacked extension, you need to load it into your browser using developer mode.

### Installation Steps (for Chrome/Edge)

1.  **Download the Files:** Clone or download this repository to a permanent location on your computer.

2.  **Open Browser Extensions Page:**
    -   In your browser, navigate to the extensions management page. You can usually find this at:
        -   Chrome: `chrome://extensions`
        -   Edge: `edge://extensions`

3.  **Enable Developer Mode:**
    -   Find the "Developer mode" toggle switch on the extensions page (usually in the top-right corner) and turn it **on**.

4.  **Load the Extension:**
    -   You should now see a button that says **"Load unpacked"**. Click it.
    -   A file dialog will open. Navigate to the directory where you saved this repository's files and select the entire folder.

5.  **Installation Complete:**
    -   The "QA Tool" extension should now appear in your list of installed extensions. You can "pin" it to your toolbar for easy access.

### How to Use the Tool

1.  **Navigate to a Webpage:** Go to any website you want to analyze.

2.  **Activate the Tool:**
    -   Click the **QA Tool icon** in your browser's toolbar.
    -   A small popup window will appear. Click the **"Analyze Page"** button.

3.  **Use the Panel:**
    -   The QA Tool panel will appear on the webpage. You can drag it by its header to move it around.
    -   Click on the section titles (e.g., "Performance," "Headings") to expand or collapse them.
    -   To close the panel, click the "X" button in the top-right corner of the panel, or click the "Analyze Page" button in the popup again.

---

*This tool is intended for development and testing purposes.*