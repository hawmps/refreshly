document.addEventListener("DOMContentLoaded", async () => {
  const buttons = document.querySelectorAll("button[data-seconds]");
  const status = document.getElementById("status");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const tabId = tab.id;

  // Load current state for this tab
  const data = await chrome.storage.local.get(String(tabId));
  const current = data[tabId];

  if (current) {
    const activeBtn = document.querySelector(`button[data-seconds="${current.seconds}"]`);
    if (activeBtn) activeBtn.classList.add("active");
    status.textContent = `Refreshing every ${formatInterval(current.seconds)}`;
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const seconds = parseInt(btn.dataset.seconds, 10);

      // Clear active state
      buttons.forEach((b) => b.classList.remove("active"));

      if (seconds === 0) {
        // Stop refreshing
        await chrome.runtime.sendMessage({ action: "stop", tabId });
        status.textContent = "Stopped";
      } else {
        btn.classList.add("active");
        await chrome.runtime.sendMessage({ action: "start", tabId, seconds });
        status.textContent = `Refreshing every ${formatInterval(seconds)}`;
      }
    });
  });
});

function formatInterval(seconds) {
  if (seconds < 60) return `${seconds}s`;
  return `${seconds / 60}m`;
}