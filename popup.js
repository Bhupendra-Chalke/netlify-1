document.addEventListener('DOMContentLoaded', () => {
    const analyzeButton = document.getElementById('analyze-button');

    analyzeButton.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                const activeTab = tabs[0];

                // Programmatically inject the CSS
                chrome.scripting.insertCSS({
                    target: { tabId: activeTab.id },
                    files: ['tool-styles.css']
                }).then(() => {
                    // After the CSS is injected, execute the content script
                    return chrome.scripting.executeScript({
                        target: { tabId: activeTab.id },
                        files: ['content.js']
                    });
                }).catch(err => {
                    console.error("Failed to inject script or CSS:", err);
                });

                window.close(); // Close the popup
            }
        });
    });
});