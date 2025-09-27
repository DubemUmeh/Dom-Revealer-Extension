// Content script that runs on all pages to extract DOM
console.log('Inspect Clone content script loaded');

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getHTML') {
    try {
      // Get the current page's rendered HTML
      const doctype = document.doctype 
        ? `<!DOCTYPE ${document.doctype.name}>\n`
        : '<!DOCTYPE html>\n';
      
      const htmlContent = doctype + document.documentElement.outerHTML;
      
      sendResponse({
        success: true,
        html: htmlContent,
        url: window.location.href,
        title: document.title
      });
    } catch (error) {
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to extract HTML'
      });
    }
  }
  
  // Return true to indicate we'll send a response asynchronously
  return true;
});

// Optional: Add visual indicator that extension is active
const extensionIndicator = document.createElement('div');
extensionIndicator.id = 'inspect-clone-indicator';
extensionIndicator.style.cssText = `
  position: fixed;
  top: 10px;
  right: 10px;
  background: #10b981;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  z-index: 10000;
  font-family: monospace;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
`;
extensionIndicator.textContent = 'Inspect Clone Ready';
document.body.appendChild(extensionIndicator);

// Show indicator briefly when page loads
setTimeout(() => {
  extensionIndicator.style.opacity = '1';
  setTimeout(() => {
    extensionIndicator.style.opacity = '0';
  }, 2000);
}, 500);