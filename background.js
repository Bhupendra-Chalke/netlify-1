const stagingHost = "tst.canon.ie";
const liveHost = "www.canon.ie";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "switchUrl") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        const currentTab = tabs[0];
        const currentUrl = new URL(currentTab.url);

        let newUrl;

        if (currentUrl.hostname.includes(stagingHost)) {
          newUrl = currentUrl.href.replace(stagingHost, liveHost);
        } else if (currentUrl.hostname.includes(liveHost)) {
          newUrl = currentUrl.href.replace(liveHost, stagingHost);
        }

        if (newUrl) {
          chrome.tabs.update(currentTab.id, { url: newUrl });
        }
      }
    });
  }
  // To indicate that we will be responding asynchronously.
  return true;
});