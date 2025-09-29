// This script is injected programmatically when the user clicks the extension button.

(function() {
    // --- HELPER FUNCTION FOR LINK CHECKING ---
    async function checkLinks(selector, resultsContainer) {
        const links = document.querySelectorAll(selector);
        resultsContainer.innerHTML = ''; // Clear previous results

        if (links.length === 0) {
            resultsContainer.innerHTML = `<p>No links found for selector: <code>${selector}</code></p>`;
            return;
        }

        const list = document.createElement('ul');
        resultsContainer.appendChild(list);

        for (const link of links) {
            const url = link.href;
            const listItem = document.createElement('li');
            let statusText = '';
            let statusStyle = 'color: green;';
            let extraInfo = '';

            if (!url || url.startsWith('javascript:') || url.startsWith('mailto:') || url.startsWith('#')) {
                statusText = 'SKIPPED';
                statusStyle = 'color: #888;';
            } else {
                try {
                    const isSameOrigin = new URL(url).hostname === window.location.hostname;
                    if (isSameOrigin) {
                        const response = await fetch(url, { method: 'HEAD' });
                        if (response.ok) {
                            statusText = 'OK';
                        } else {
                            statusText = `BROKEN (${response.status})`;
                            statusStyle = 'color: red;';
                        }
                    } else {
                        statusText = 'OK';
                        extraInfo += ' <span style="color: blue;">(Cross-origin, status not checked)</span>';
                    }
                } catch (error) {
                    statusText = 'ERROR';
                    statusStyle = 'color: red;';
                    extraInfo += ' (Cannot check - likely malformed URL or network issue)';
                }
            }

            if (link.target === '_blank') {
                extraInfo += ' <strong style="color: orange;">[Opens in New Tab]</strong>';
            }

            listItem.innerHTML = `<a href="${url}" target="_blank">${link.textContent.trim() || url}</a>: <strong style="${statusStyle}">${statusText}</strong>${extraInfo}`;
            list.appendChild(listItem);
        }
    }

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

        // --- CONFIGURABLE SELECTORS ---
        // IMPORTANT: Update these selectors to match your site's structure.
        const SELECTORS = {
            topNavLinks: '#main-nav a',
            footerLinks: 'footer a',
            offerBlocks: '.offer-block',
            weRecommendContainer: '#we-recommend',
            weRecommendBlocks: '.ro-block',
            inkFinder: '#ink-finder',
            ourTopPicksItems: '#top-picks .product-item',
            outOfStockIndicator: '.out-of-stock',
            rangeExplorerLinks: '#range-explorer a',
            adviceInspirationContainer: '#advice-inspiration',
            adviceInspirationBlocks: '.inspiration-block',
            genericUntranslatedPattern: /\[TBC\]|TRANSLATE/i // Regex to find untranslated text
        };

        // --- GATHER AND DISPLAY QA INFORMATION ---

        // --- Site-Specific Checks ---
        const { details: siteDetails, contentDiv: siteContent } = createCollapsibleSection('Site-Specific Checklist');
        siteContent.innerHTML = ''; // Clear placeholder
        content.appendChild(siteDetails);

        // --- Link Health Sub-section ---
        const { details: linkDetails, contentDiv: linkContent } = createCollapsibleSection('Link Health');
        siteContent.appendChild(linkDetails);

        const topNavContainer = document.createElement('div');
        topNavContainer.innerHTML = '<h5>Top Navigation Links</h5>';
        const topNavResults = document.createElement('div');
        topNavContainer.appendChild(topNavResults);
        linkContent.appendChild(topNavContainer);
        checkLinks(SELECTORS.topNavLinks, topNavResults);

        const footerContainer = document.createElement('div');
        footerContainer.innerHTML = '<h5>Footer Links</h5>';
        const footerResults = document.createElement('div');
        footerContainer.appendChild(footerResults);
        linkContent.appendChild(footerContainer);
        checkLinks(SELECTORS.footerLinks, footerResults);

        // --- New Window Check ---
        const { details: newWindowDetails, contentDiv: newWindowContent } = createCollapsibleSection('Links Opening in New Window');
        const internalLinks = Array.from(document.querySelectorAll('a')).filter(link => {
            try {
                return new URL(link.href).hostname === window.location.hostname;
            } catch {
                return false;
            }
        });
        const internalNewWindowLinks = internalLinks.filter(link => link.target === '_blank');

        if (internalNewWindowLinks.length > 0) {
            newWindowContent.innerHTML = `<p style="color: red;">Found ${internalNewWindowLinks.length} internal link(s) that open in a new window. Store pages should open in the same window.</p>`;
            let list = '<ul>';
            internalNewWindowLinks.forEach(link => {
                list += `<li><a href="${link.href}" target="_blank">${link.textContent.trim() || link.href}</a></li>`;
            });
            list += '</ul>';
            newWindowContent.innerHTML += list;
        } else {
            newWindowContent.innerHTML = `<p style="color: green;">✔ All internal links appear to open in the same window.</p>`;
        }
        siteContent.appendChild(newWindowDetails);

        // --- Promotions & Content Sub-section ---
        const { details: promoDetails, contentDiv: promoContent } = createCollapsibleSection('Promotions & Content');
        siteContent.appendChild(promoDetails);

        // Helper for sentence case
        const isSentenceCase = (str) => {
            if (!str) return true; // Don't fail on empty strings
            return str.charAt(0) === str.charAt(0).toUpperCase() && str.slice(1) === str.slice(1).toLowerCase();
        };

        // Check "We Recommend"
        const weRecommendContainer = document.querySelector(SELECTORS.weRecommendContainer);
        const weRecommendResults = document.createElement('div');
        weRecommendResults.innerHTML = '<h5>"We Recommend" Section</h5>';
        if (weRecommendContainer) {
            const blocks = weRecommendContainer.querySelectorAll(SELECTORS.weRecommendBlocks);
            const header = weRecommendContainer.querySelector('h2, h3'); // Adjust selector as needed
            let results = '<ul>';
            results += blocks.length === 4 ? `<li style="color: green;">✔ Contains exactly 4 blocks.</li>` : `<li style="color: red;">✖ Found ${blocks.length} blocks, expected 4.</li>`;

            const firstIsInkFinder = blocks.length > 0 && blocks[0].matches(SELECTORS.inkFinder);
            results += firstIsInkFinder ? `<li style="color: green;">✔ Ink Finder is the first block.</li>` : `<li style="color: red;">✖ Ink Finder is NOT the first block.</li>`;

            const headerText = header ? header.textContent.trim() : '';
            results += isSentenceCase(headerText) ? `<li style="color: green;">✔ Header is in sentence case.</li>` : `<li style="color: red;">✖ Header "${headerText}" is not in sentence case.</li>`;
            results += '</ul>';
            weRecommendResults.innerHTML += results;
        } else {
            weRecommendResults.innerHTML += `<p>Section not found using selector: <code>${SELECTORS.weRecommendContainer}</code></p>`;
        }
        promoContent.appendChild(weRecommendResults);

        // Check "Our Top Picks" for OOS
        const topPicksResults = document.createElement('div');
        topPicksResults.innerHTML = '<h5>"Our Top Picks" Section</h5>';
        const topPicksItems = document.querySelectorAll(SELECTORS.ourTopPicksItems);
        if (topPicksItems.length > 0) {
            const oosItems = Array.from(topPicksItems).filter(item => item.querySelector(SELECTORS.outOfStockIndicator));
            if (oosItems.length > 0) {
                let list = `<p style="color: red;">✖ Found ${oosItems.length} Out of Stock item(s):</p><ul>`;
                oosItems.forEach(item => {
                    const title = item.querySelector('.product-title')?.textContent.trim() || 'Unknown Product';
                    list += `<li>${title}</li>`;
                });
                list += '</ul>';
                topPicksResults.innerHTML += list;
            } else {
                topPicksResults.innerHTML += `<p style="color: green;">✔ No Out of Stock items found.</p>`;
            }
        } else {
            topPicksResults.innerHTML += `<p>No items found using selector: <code>${SELECTORS.ourTopPicksItems}</code></p>`;
        }
        promoContent.appendChild(topPicksResults);

        // Check "Advice & Inspiration"
        const adviceResults = document.createElement('div');
        adviceResults.innerHTML = '<h5>"ADVICE & INSPIRATION" Section</h5>';
        const adviceContainer = document.querySelector(SELECTORS.adviceInspirationContainer);
        if (adviceContainer) {
            const blocks = adviceContainer.querySelectorAll(SELECTORS.adviceInspirationBlocks);
            const header = adviceContainer.querySelector('h2, h3');
            let results = '<ul>';
            results += blocks.length === 3 ? `<li style="color: green;">✔ Contains exactly 3 blocks.</li>` : `<li style="color: red;">✖ Found ${blocks.length} blocks, expected 3.</li>`;

            const headerText = header ? header.textContent.trim() : '';
            results += isSentenceCase(headerText) ? `<li style="color: green;">✔ Header is in sentence case.</li>` : `<li style="color: red;">✖ Header "${headerText}" is not in sentence case.</li>`;
            results += '</ul>';
            adviceResults.innerHTML += results;
        } else {
            adviceResults.innerHTML += `<p>Section not found using selector: <code>${SELECTORS.adviceInspirationContainer}</code></p>`;
        }
        promoContent.appendChild(adviceResults);

        // --- General Health Checks ---
        const { details: healthDetails, contentDiv: healthContent } = createCollapsibleSection('General Page Health');
        healthContent.innerHTML = ''; // Clear placeholder
        content.appendChild(healthDetails);

        // Untranslated text check
        const untranslatedResults = document.createElement('div');
        untranslatedResults.innerHTML = '<h5>Untranslated Text Check</h5>';
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        const foundStrings = [];

        while (node = walker.nextNode()) {
            if (node.parentElement.tagName !== 'SCRIPT' && node.parentElement.tagName !== 'STYLE') {
                if (SELECTORS.genericUntranslatedPattern.test(node.nodeValue)) {
                    foundStrings.push({ text: node.nodeValue.trim(), element: node.parentElement });
                }
            }
        }

        if (foundStrings.length > 0) {
            let list = `<p style="color: red;">✖ Found ${foundStrings.length} potential instance(s) of untranslated text:</p><ul>`;
            foundStrings.forEach((item, index) => {
                const findButtonId = `qa-find-untranslated-${index}`;
                // Using textContent to prevent any HTML in the text from being rendered
                const textSnippet = document.createElement('code');
                textSnippet.textContent = item.text;
                list += `<li>${textSnippet.outerHTML} <button id="${findButtonId}">Find</button></li>`;

                // Add click listener after rendering
                setTimeout(() => {
                    document.getElementById(findButtonId).addEventListener('click', () => {
                        const originalStyle = item.element.style.outline;
                        item.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        item.element.style.outline = '3px dashed red';
                        setTimeout(() => {
                            item.element.style.outline = originalStyle;
                        }, 3000);
                    });
                }, 0);
            });
            list += '</ul>';
            untranslatedResults.innerHTML += list;
        } else {
            untranslatedResults.innerHTML += `<p style="color: green;">✔ No untranslated text patterns found.</p>`;
        }
        healthContent.appendChild(untranslatedResults);

        // --- Original Generic Checks ---
        const { details: genericDetails, contentDiv: genericContent } = createCollapsibleSection('Generic Page Analysis');
        content.appendChild(genericDetails);

        // Page Load Time
        const { details: perfDetails, contentDiv: perfContent } = createCollapsibleSection('Performance');
        if (window.performance && window.performance.timing) {
            const timing = window.performance.timing;
            const loadTime = (timing.loadEventEnd - timing.navigationStart) / 1000;
            perfContent.innerHTML = `<p><strong>Page Load Time:</strong> ${loadTime > 0 ? loadTime.toFixed(2) : 'N/A'} seconds</p>`;
        } else {
            perfContent.innerHTML = `<p>Performance timing not available.</p>`;
        }
        genericContent.appendChild(perfDetails);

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
        genericContent.appendChild(headingDetails);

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
        genericContent.appendChild(imgDetails);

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
        genericContent.appendChild(metaDetails);

        // Cookies
        const { details: cookieDetails, contentDiv: cookieContent } = createCollapsibleSection('Cookies');
        const cookies = document.cookie;
        if (cookies) {
            cookieContent.innerHTML = `<p>${cookies.split(';').join(';<br>')}</p>`;
        } else {
            cookieContent.innerHTML = `<p>No cookies found for this document.</p>`;
        }
        genericContent.appendChild(cookieDetails);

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