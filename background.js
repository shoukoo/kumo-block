browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url) {
    console.log(`[kumo] tab ${tabId} -> ${changeInfo.url}`);
  }
});
