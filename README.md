# QA Bookmarklet

This is a simple but powerful bookmarklet to help with quality assurance (QA) testing on web pages. It injects a floating panel onto the current page with useful information for developers and testers.

## Features

The QA Tool provides the following information in a clean, collapsible interface:

-   **Performance:** See the page load time.
-   **Headings:** View the document's heading structure (H1-H6) to check for semantic correctness.
-   **Images without Alt Text:** Lists all images that are missing an `alt` attribute or have an empty one, which is crucial for accessibility.
-   **Meta Information:** Displays the page's title, meta description, and meta keywords.
-   **Cookies:** Shows any cookies associated with the current document.

The tool's panel is also draggable, so you can move it around the screen to where it's most convenient.

## How to Use

To use this tool, you need to host the `qa-bookmarklet.js` and `styles.css` files on a web server or a service like GitHub Pages.

### 1. Update the File Paths

Before you can use the bookmarklet, you need to edit two files to point to the location where you'll be hosting them:

1.  **`index.html`**:
    -   Open `index.html`.
    -   Find the `<a>` tag with the class `bookmarklet`.
    -   In its `href` attribute, replace `https://your-domain.com/qa-bookmarklet.js` with the actual URL to your hosted `qa-bookmarklet.js` file.

2.  **`qa-bookmarklet.js`**:
    -   Open `qa-bookmarklet.js`.
    -   Near the end of the file, find the line that creates the stylesheet link.
    -   Replace `https://your-domain.com/styles.css` with the actual URL to your hosted `styles.css` file.

### 2. Host the Files

Upload `qa-bookmarklet.js` and `styles.css` to a web-accessible location. For example, if you're using GitHub Pages, they could be available at `https://your-username.github.io/your-repo/qa-bookmarklet.js` and `https://your-username.github.io/your-repo/styles.css`.

### 3. Install the Bookmarklet

1.  Open the `index.html` file in your browser (either locally or from your hosted location).
2.  Drag the "QA Tool" link and drop it onto your browser's bookmarks bar.

### 4. Run the Tool

1.  Navigate to any website you want to test.
2.  Click the "QA Tool" bookmarklet you just saved in your bookmarks bar.
3.  The QA Tool panel will appear on the page. You can drag it around and expand/collapse the sections as needed. To close it, click the "X" button.

---

*This tool is intended for development and testing purposes.*