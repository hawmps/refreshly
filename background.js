const timers = {};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "start") {
    startRefresh(msg.tabId, msg.seconds);
  } else if (msg.action === "stop") {
    stopRefresh(msg.tabId);
  }
  sendResponse({ ok: true });
});

function startRefresh(tabId, seconds) {
  // Clear any existing timer for this tab
  stopRefresh(tabId);

  // Save state
  chrome.storage.local.set({ [tabId]: { seconds } });

  // Use setInterval via alarms for short intervals
  timers[tabId] = setInterval(() => {
    chrome.tabs.reload(tabId).catch(() => {
      // Tab was closed — clean up
      stopRefresh(tabId);
    });
  }, seconds * 1000);
}

function stopRefresh(tabId) {
  if (timers[tabId]) {
    clearInterval(timers[tabId]);
    delete timers[tabId];
  }
  chrome.storage.local.remove(String(tabId));
}

// Clean up when a tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  stopRefresh(tabId);
});