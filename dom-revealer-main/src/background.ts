// Background script for the extension
console.log('Inspect Clone background script loaded');

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Inspect Clone extension installed');
});

// Handle messages between popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCurrentTab') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        sendResponse({
          success: true,
          tab: {
            id: tabs[0].id,
            url: tabs[0].url,
            title: tabs[0].title
          }
        });
      } else {
        sendResponse({
          success: false,
          error: 'No active tab found'
        });
      }
    });
    return true; // Indicates we'll send a response asynchronously
  }
});

// Optional: Handle tab updates to refresh content
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Page has finished loading, content script will be ready
    console.log('Page loaded:', tab.url);
  }
});