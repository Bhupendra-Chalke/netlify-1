document.addEventListener('DOMContentLoaded', function() {
  const switchUrlButton = document.getElementById('switch-url');

  switchUrlButton.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action: 'switchUrl' });
    window.close();
  });
});