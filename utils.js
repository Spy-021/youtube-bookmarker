/**
 * Retrieve the currently active tab in the last focused window.
 *
 * Queries the Chrome Tabs API for the active tab in the last focused window and
 * returns the Tab object if one is found, otherwise returns undefined.
 *
 * @async
 * @returns {Promise<chrome.tabs.Tab|undefined>} Promise resolving to the active tab or undefined.
 */
export async function getCurrentTab () {
  const queryOptions = { active: true, lastFocusedWindow: true }
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  const [tab] = await chrome.tabs.query(queryOptions)
  return tab
}

/**
 * Asynchronously obtains the YouTube video identifier ('v' query parameter)
 * from the provided tab or from the current active tab.
 *
 * If `activeTabParam` is not provided this function calls `getCurrentTab()` to
 * retrieve the active tab. If there is no active tab, the active tab is not a
 * YouTube video page, or the URL has no 'v' query parameter, the function
 * resolves to null.
 *
 * @async
 * @param {Object} [activeTabParam] - Optional tab object to inspect.
 * @param {string} [activeTabParam.url] - URL string of the tab (used to extract query params).
 * @returns {Promise<string|null>} Promise resolving to the YouTube video ID (value of 'v')
 * or null if not available.
 * @example
 * const videoId = await getCurrentYouTubeVideoId(); // 'dQw4w9WgXcQ' or null
 * @see getCurrentTab
 * @see isYouTubeVideoPage
 */
export async function getCurrentYouTubeVideoId (activeTabParam) {
  const activeTab = activeTabParam || await getCurrentTab()
  if (!activeTab) return null
  if (!isYouTubeVideoPage(activeTab)) return null
  const queryParameters = activeTab.url.split('?')[1]
  const urlParameters = new URLSearchParams(queryParameters)
  return urlParameters.get('v')
}

/**
 * Determine whether a given (or the current) browser tab is a YouTube video page.
 *
 * If no tab object is provided, the function will call getCurrentTab() to obtain the active tab.
 * The check returns false if there is no active tab, the tab has no URL, or the URL does not
 * include the YouTube video watch path ("youtube.com/watch").
 *
 * @async
 * @param {Object} [activeTabParam] - Optional browser tab object to check.
 * @param {string} [activeTabParam.url] - The URL of the tab.
 * @returns {Promise<boolean>} Promise that resolves to true if the tab is a YouTube watch page, otherwise false.
 *
 * @example
 * // Explicit tab
 * await isYouTubeVideoPage({ url: 'https://www.youtube.com/watch?v=abc123' }) // true
 *
 * @example
 * // Use current active tab
 * await isYouTubeVideoPage() // true or false depending on current tab
 */
export async function isYouTubeVideoPage (activeTabParam) {
  const activeTab = activeTabParam || await getCurrentTab()
  if (!activeTab) return false
  if (!activeTab.url) return false
  if (!activeTab.url.includes('youtube.com/watch')) return false
  return true
}
