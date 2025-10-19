/**
 * @typedef {'NEW' | 'PLAY' | 'DELETE'} MessageTypes
 *
 * @typedef {{ type: MessageTypes, value: number, videoId: string }} YouTubeMessage
 *
 * @typedef {{ time: number, desc: string, title: string }} Bookmark
 */

/**
 * Get the current YouTube video ID from the page URL
 * This version works in content scripts (doesn't use chrome.tabs)
 * @returns {string|null}
 */
function getCurrentYouTubeVideoId () {
  const url = window.location.href
  if (!url.includes('youtube.com/watch')) return null
  const queryParameters = url.split('?')[1]
  if (!queryParameters) return null
  const urlParameters = new URLSearchParams(queryParameters)
  return urlParameters.get('v')
}

class YouTubeBookmarkManager {
  static self = null

  constructor () {
    if (YouTubeBookmarkManager.self) {
      return YouTubeBookmarkManager.self
    }

    this.youtubeLeftControls = null
    /** @type {HTMLVideoElement} */ this.youtubePlayer = null // HTMLVideoElement
    /** @type {string} */ this.currentVideoId = ''

    // Initialize currentVideoBookmarks by fetching existing bookmarks
    this.fetchBookmarks()

    YouTubeBookmarkManager.self = this
  }

  /**
   * @param {YouTubeMessage} obj
   * @param {chrome.runtime.MessageSender} sender
   * @param {(response?: any) => void} response
   * @returns {void}
   */
  onMessage (obj, sender, response) {
    const { type, value, videoId } = obj

    if (type === 'NEW') {
      this.currentVideoId = videoId
      this.newVideoLoaded()
    } else if (type === 'PLAY') {
      this.youtubePlayer.currentTime = Number(value)
      this.youtubePlayer.play()
    } else if (type === 'DELETE') {
      this.deleteBookmark(
        value,
        () => {
          response(this.currentVideoBookmarks)
        }
      )
    }
  }

  /**
   * Add a bookmark button to the YouTube player's left control bar for bookmarking the current timestamp.
   *
   * If a button with the class "bookmark-btn" already exists, this method does nothing.
   * When no existing button is found, it:
   *  - creates an <img> element and sets its src via chrome.runtime.getURL('assets/bookmark.png'),
   *  - applies classes "ytp-button bookmark-btn", sets marginLeft to "auto" and a title,
   *  - finds and stores references to the left controls container (first '.ytp-left-controls') and
   *    the video element (first '.video-stream') on the instance as this.youtubeLeftControls and this.youtubePlayer,
   *  - appends the created button to the left controls and registers a click listener that invokes
   *    this.addNewBookmarkEventHandler with the instance bound as its this value.
   *
   * Side effects:
   *  - Mutates the DOM by appending an element to the YouTube controls.
   *  - Mutates the instance by assigning this.youtubeLeftControls and this.youtubePlayer.
   *
   * Environment:
   *  - Designed to run as a content script on YouTube pages and depends on chrome.runtime.getURL.
   *
   * Behavior notes:
   *  - No value is returned.
   *  - If expected DOM elements ('.ytp-left-controls' or '.video-stream') are missing when attempting to append,
   *    a runtime error (e.g., TypeError) may be thrown.
   *
   * @returns {void}
   */
  newVideoLoaded () {
    const bookmarkBtnExists = document.getElementsByClassName('bookmark-btn')[0]

    if (!bookmarkBtnExists) {
      const bookmarkAddBtn = document.createElement('img')

      bookmarkAddBtn.src = chrome.runtime.getURL('assets/bookmark.png')
      bookmarkAddBtn.className = 'ytp-button ' + 'bookmark-btn'
      bookmarkAddBtn.style.marginLeft = 'auto'
      bookmarkAddBtn.title = 'Click to bookmark current timestamp'

      this.youtubeLeftControls = document.getElementsByClassName('ytp-left-controls')[0]
      this.youtubePlayer = /** @type {HTMLVideoElement} */ (document.getElementsByClassName('video-stream')[0])

      this.youtubeLeftControls.append(bookmarkAddBtn)
      bookmarkAddBtn.addEventListener('click', this.addNewBookmarkEventHandler.bind(this))
    }
  }

  /**
   * Ensure that `this.currentVideoId` is populated.
   *
   * If `this.currentVideoId` is already set this method is a no-op. Otherwise it
   * attempts to retrieve the current YouTube video ID by calling
   * `getCurrentYouTubeVideoId()` and assigns the result to `this.currentVideoId`.
   * If no video ID can be obtained, an error is logged and the method returns
   * without setting `this.currentVideoId`.
   *
   * @returns {void}
   */
  ensureCurrentVideoId () {
    if (!this.currentVideoId) {
      const videoId = getCurrentYouTubeVideoId()
      if (!videoId) {
        return
      }
      this.currentVideoId = videoId
    }
  }

  /**
   * Creates a new bookmark for the current YouTube video time and persists it to chrome.storage.sync.
   *
   * Behavior:
   * - Reads the current playback time from this.youtubePlayer (expected to be an HTMLVideoElement).
   * - Reads the video title from the page selector 'h1.title yt-formatted-string', defaulting to 'Unknown Title' if not found.
   * - Constructs a bookmark object of the shape: { time: number, desc: string } where desc is produced via this.getTime(currentTime) prefixed by the title.
   * - Merges the new bookmark into this.currentVideoBookmarks (expected to be an Array), sorts bookmarks by `time` ascending, and stores the JSON-stringified array under the key this.currentVideo in chrome.storage.sync.
   *
   * Notes:
   * - This method performs an asynchronous storage write but does not await or handle errors from chrome.storage.sync.set.
   * - It relies on instance properties: this.youtubePlayer, this.getTime(), this.currentVideo, and this.currentVideoBookmarks being correctly initialized.
   *
   * @function
   * @name addNewBookmarkEventHandler
   * @instance
   * @returns {void} No value is returned; a bookmark is persisted as a side effect.
   * @throws {TypeError} May throw runtime errors if expected instance properties are missing or of incorrect types.
   */
  addNewBookmarkEventHandler () {
    this.ensureCurrentVideoId()
    const currentTime = /** @type {HTMLVideoElement} */ (this.youtubePlayer).currentTime
    const title = document.querySelector('h1.title yt-formatted-string')?.textContent || 'Unknown Title'
    const newBookmark = {
      time: currentTime,
      title,
      desc: `Bookmark at ${this.getTime(currentTime)}`,
    }

    this.currentVideoBookmarks = [
      ...this.currentVideoBookmarks,
      newBookmark
    ].sort((a, b) => a.time - b.time)
    chrome.storage.sync.set({
      [this.currentVideoId]: JSON.stringify(
        this.currentVideoBookmarks
      )
    })
  }

  /**
   * Remove a bookmark for the currently loaded video and persist the updated list.
   *
   * Filters out any bookmark whose `time` property strictly equals the provided `timestamp`
   * from `this.currentVideoBookmarks`, then persists the updated bookmarks array (stringified)
   * to `chrome.storage.sync` using `this.currentVideoId` as the storage key.
   *
   * @param {number} timestamp - The timestamp (in seconds) of the bookmark to delete.
   * @param {() => void} resolve - Callback function to call after deletion
   * @returns {void}
   */
  deleteBookmark (timestamp, resolve) {
    this.ensureCurrentVideoId()
    this.currentVideoBookmarks = this.currentVideoBookmarks.filter(
      (bookmark) => bookmark.time !== timestamp
    )

    chrome.storage.sync.set({
      [this.currentVideoId]: JSON.stringify(this.currentVideoBookmarks)
    }, resolve)
  }

  /**
   * Asynchronously loads bookmarks for the currently selected video from chrome.storage.sync.
   *
   * Reads the storage entry keyed by `this.currentVideo`, parses the stored JSON string
   * (falling back to an empty array if nothing is stored), assigns the resulting array to
   * `this.currentVideoBookmarks`, and resolves with that array.
   *
   * This function always resolves (it wraps the storage callback in a Promise and does not reject).
   * It requires the `chrome.storage` API to be available (typical in a browser extension context).
   *
   * @async
   * @function fetchBookmarks
   * @returns {Promise<Array<Object>>} Promise that resolves to an array of bookmark objects for the current video
   */
  fetchBookmarks () {
    return new Promise((resolve) => {
      chrome.storage.sync.get([this.currentVideoId], (result) => {
        const bookmarks = JSON.parse(result[this.currentVideoId] || '[]')
        /** @type {Array<Bookmark>} */ this.currentVideoBookmarks = bookmarks
        resolve(bookmarks)
      })
    })
  }

  /**
   * Convert a number of seconds to an "HH:MM:SS" formatted string.
   *
   * Uses a UTC-based Date (epoch 0) and toISOString to produce a timezone-independent result.
   *
   * @param {number} t - Time in seconds to format (may be integer or fractional).
   * @returns {string} The time formatted as "HH:MM:SS".
   */
  getTime (t) {
    const date = new Date(0)
    date.setSeconds(t)

    return date.toISOString().substring(11, 19)
  }
}

(() => {
  const ytpbm = new YouTubeBookmarkManager()

  chrome.runtime.onMessage.addListener(ytpbm.onMessage.bind(ytpbm))

  // Initial load then chrome.tabs.onUpdated won't trigger for refreshes
  // and only triggers on URL changes e.g. navigating to a new video
  ytpbm.newVideoLoaded()
})()
