// Browser extension utilities for fetching HTML content directly from pages

export interface FetchResult {
  success: boolean;
  html?: string;
  error?: string;
  url?: string;
  title?: string;
}

// Get HTML from the current active tab
export const getCurrentTabHTML = async (): Promise<FetchResult> => {
  try {
    // Check if we're in a browser extension environment
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      throw new Error('Extension APIs not available');
    }

    // Get the current active tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tabs[0] || !tabs[0].id) {
      throw new Error('No active tab found');
    }

    const tab = tabs[0];

    // Check if we can access this tab (some special pages are restricted)
    if (tab.url?.startsWith('chrome://') || 
        tab.url?.startsWith('chrome-extension://') ||
        tab.url?.startsWith('edge://') ||
        tab.url?.startsWith('moz-extension://')) {
      throw new Error('Cannot access browser internal pages');
    }

    // Inject content script if needed and get HTML
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        // This function runs in the context of the target page
        const doctype = document.doctype 
          ? `<!DOCTYPE ${document.doctype.name}>\n`
          : '<!DOCTYPE html>\n';
        
        return {
          html: doctype + document.documentElement.outerHTML,
          url: window.location.href,
          title: document.title
        };
      }
    });

    if (!results || !results[0] || !results[0].result) {
      throw new Error('Failed to extract HTML from the page');
    }

    const result = results[0].result;

    console.log(`Successfully extracted HTML from ${result.url}`);
    return {
      success: true,
      html: result.html,
      url: result.url,
      title: result.title
    };

  } catch (error) {
    console.error('Error getting current tab HTML:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// For backwards compatibility - now gets current tab instead of fetching URL
export const fetchRenderedHTML = async (url?: string): Promise<FetchResult> => {
  // In extension mode, we ignore the URL parameter and get current tab
  return getCurrentTabHTML();
};
