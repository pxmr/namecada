// A popup would close as soon as the user clicks away, which aborts the scan.
// The action opens a full tab instead; the page stays alive while it runs.
chrome.action.onClicked.addListener(() => {
	chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
});
