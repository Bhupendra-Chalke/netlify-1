// This script is injected programmatically when the user clicks the extension button.

(function() {
    // --- 1. DEFINE THE QA TOOL FUNCTIONALITY ---

    function toggleQaPanel() {
        // If the tool already exists, remove it and stop. This allows the button to be a toggle.
        const existingContainer = document.getElementById('qa-tool-container');
        if (existingContainer) {
            existingContainer.remove();
            return;
        }

        // --- CREATE THE UI ---
        const container = document.createElement('div');
        container.id = 'qa-tool-container';

        const header = document.createElement('div');
        header.id = 'qa-tool-header';
        header.innerHTML = '<h2>QA Tool</h2>';

        const closeButton = document.createElement('button');
        closeButton.id = 'qa-tool-close';
        closeButton.textContent = 'X';
        closeButton.onclick = () => container.remove();
        header.appendChild(closeButton);

        const content = document.createElement('div');
        content.id = 'qa-tool-content';

        container.appendChild(header);
        container.appendChild(content);

        // --- HELPER FUNCTION TO CREATE SECTIONS ---
        function createCollapsibleSection(title) {
            const details = document.createElement('details');
            details.open = true;
            const summary = document.createElement('summary');
            summary.textContent = title;
            const contentDiv = document.createElement('div');
            contentDiv.className = 'qa-tool-section-content';
            details.appendChild(summary);
            details.appendChild(contentDiv);
            return { details, contentDiv };
        }

        // --- GATHER AND DISPLAY QA INFORMATION ---

        // Page Load Time
        const { details: perfDetails, contentDiv: perfContent } = createCollapsibleSection('Performance');
        if (window.performance && window.performance.timing) {
            const timing = window.performance.timing;
            const loadTime = (timing.loadEventEnd - timing.navigationStart) / 1000;
            perfContent.innerHTML = `<p><strong>Page Load Time:</strong> ${loadTime > 0 ? loadTime.toFixed(2) : 'N/A'} seconds</p>`;
        } else {
            perfContent.innerHTML = `<p>Performance timing not available.</p>`;
        }
        content.appendChild(perfDetails);

        // Heading Structure
        const { details: headingDetails, contentDiv: headingContent } = createCollapsibleSection('Headings');
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let headingList = '<ul>';
        if (headings.length > 0) {
            headings.forEach(h => {
                const indent = (parseInt(h.tagName.substring(1)) - 1) * 15;
                headingList += `<li style="padding-left: ${indent}px;"><strong>${h.tagName}</strong>: ${h.textContent.trim()}</li>`;
            });
        } else {
            headingList += '<li>No headings found on page.</li>';
        }
        headingList += '</ul>';
        headingContent.innerHTML = headingList;
        content.appendChild(headingDetails);

        // Images without Alt Text
        const { details: imgDetails, contentDiv: imgContent } = createCollapsibleSection('Images without Alt Text');
        const images = document.querySelectorAll('img:not([alt]), img[alt=""]');
        if (images.length === 0) {
            imgContent.innerHTML = '<p>All images have alt text. Good job!</p>';
        } else {
            let imageList = `<ul><p>${images.length} image(s) missing alt text:</p>`;
            images.forEach(img => {
                imageList += `<li><a href="${img.src}" target="_blank" style="word-break: break-all;">${img.src}</a></li>`;
            });
            imageList += '</ul>';
            imgContent.innerHTML = imageList;
        }
        content.appendChild(imgDetails);

        // Meta Information
        const { details: metaDetails, contentDiv: metaContent } = createCollapsibleSection('Meta Information');
        const metaTitle = document.querySelector('title')?.textContent || 'N/A';
        const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || 'N/A';
        const metaKeywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content') || 'N/A';
        metaContent.innerHTML = `
            <p><strong>Title:</strong> ${metaTitle}</p>
            <p><strong>Description:</strong> ${metaDescription}</p>
            <p><strong>Keywords:</strong> ${metaKeywords}</p>
        `;
        content.appendChild(metaDetails);

        // Cookies
        const { details: cookieDetails, contentDiv: cookieContent } = createCollapsibleSection('Cookies');
        const cookies = document.cookie;
        if (cookies) {
            cookieContent.innerHTML = `<p>${cookies.split(';').join(';<br>')}</p>`;
        } else {
            cookieContent.innerHTML = `<p>No cookies found for this document.</p>`;
        }
        content.appendChild(cookieDetails);

        // --- MAKE IT DRAGGABLE ---
        let isDragging = false;
        let offsetX, offsetY;

        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            offsetX = e.clientX - container.offsetLeft;
            offsetY = e.clientY - container.offsetTop;
            header.style.cursor = 'grabbing';
            document.body.style.userSelect = 'none'; // Prevent text selection while dragging
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                container.style.left = `${e.clientX - offsetX}px`;
                container.style.top = `${e.clientY - offsetY}px`;
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            header.style.cursor = 'move';
            document.body.style.userSelect = '';
        });

        // --- APPEND TO BODY ---
        document.body.appendChild(container);
    }

    // --- 2. RUN THE TOOL ---
    toggleQaPanel();

})();