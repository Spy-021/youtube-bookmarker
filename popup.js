import { getCurrentTab, getCurrentYouTubeVideoId } from './utils.js'

// adding a new bookmark row to the popup
const addNewBookmarkRow = (bookmark, videoId, container) => {
  const bookmarkElement = document.createElement('div')
  bookmarkElement.className = 'bookmark'
  bookmarkElement.id = `bookmark-${bookmark.time}`
  bookmarkElement.setAttribute('data-timestamp', bookmark.time)

  const titleElement = document.createElement('div')
  titleElement.className = 'bookmark-title'
  titleElement.textContent = bookmark.desc

  const controlElement = document.createElement('div')
  controlElement.className = 'bookmark-controls'

  setBookmarkAttributes('play', onPlay, controlElement)
  setBookmarkAttributes('delete', onDelete, controlElement)

  bookmarkElement.appendChild(titleElement)
  bookmarkElement.appendChild(controlElement)

  container.appendChild(bookmarkElement)
}

/**
 * Render a list of bookmarks for a given video into the DOM.
 *
 * This function targets the DOM element with id "bookmarks", clears its
 * current contents, and then either:
 *  - inserts a placeholder message when no bookmarks are provided, or
 *  - iterates the provided bookmarks array and delegates row creation to
 *    addNewBookmarkRow(bookmark, videoId, bookmarksElement).
 *
 * The bookmarks parameter defaults to an empty array if not supplied.
 *
 * @param {string} videoId - The ID of the video whose bookmarks are being displayed.
 *
 * @param {Array<Object>} [bookmarks=[]] - Array of bookmark objects to render. Each bookmark is an object
 *                                         representing a saved moment for the video (structure is
 *                                         determined elsewhere in the codebase).
 * @returns {void}
 */
const viewBookmarks = (videoId, bookmarks = []) => {
  const bookmarksElement = document.getElementById('bookmarks')
  bookmarksElement.innerHTML = ''

  if (bookmarks.length === 0) {
    bookmarksElement.innerHTML = '<i class="row">No bookmarks for this video yet.</i>'
    return
  }

  for (let i = 0; i < bookmarks.length; i++) {
    const bookmark = bookmarks[i]
    addNewBookmarkRow(bookmark, videoId, bookmarksElement)
  }
}

/**
 * Handle a play action for a bookmark item.
 *
 * Finds the closest ancestor element with the class "bookmark" from the event target,
 * reads its "data-timestamp" attribute, and if present requests the current active tab
 * and sends a message to the content script to play the video at that timestamp.
 *
 * @param {Event} e - The DOM event (usually a click) fired on a play control inside a .bookmark element.
 * @returns {void}
 */
const onPlay = (e) => {
  const bookmarkElement = e.target instanceof HTMLElement ? e.target.closest('.bookmark') : null
  if (!bookmarkElement) return

  const timestamp = bookmarkElement.getAttribute('data-timestamp')
  if (!timestamp) return

  getCurrentTab().then((tab) => {
    chrome.tabs.sendMessage(
      tab.id,
      {
        type: 'PLAY',
        value: Number(timestamp),
      }
    )
  })
}

/**
 * Handle a delete action for a bookmark item.
 *
 * Finds the closest ancestor element with the class "bookmark" from the event target,
 * reads its "data-timestamp" attribute, and if present requests the current active tab
 *
 * @param {Event} e - The DOM event (usually a click) fired on a delete control inside a .bookmark element.
 * @returns {void}
 */
const onDelete = (e) => {
  const bookmarkElement = e.target instanceof HTMLElement ? e.target.closest('.bookmark') : null
  if (!bookmarkElement) return

  const timestamp = bookmarkElement.getAttribute('data-timestamp')
  if (!timestamp) return

  const bookmarkRow = document.getElementById(`bookmark-${timestamp}`)
  if (bookmarkRow) {
    bookmarkRow.remove()
  }

  getCurrentTab().then((tab) => {
    chrome.tabs.sendMessage(
      tab.id,
      {
        type: 'DELETE',
        value: Number(timestamp),
      }
    )
  }, viewBookmarks)
}

/**
 * Create and configure an <img> control element, attach a click handler, and append it to a parent element.
 *
 * @param {string} src - Base name (without extension) of the image file under the "assets" folder.
 *                       The element's `src` will be set to `assets/${src}.png`.
 * @param {Function} eventListener - Click event handler to attach to the created element.
 * @param {HTMLElement} controlParentElement - Parent DOM element to which the created control will be appended.
 * @returns {void}
 *
 * @remarks
 * - The image `title` is set to the `src` with the first character uppercased.
 * - The element's inline style sets `margin-left: auto`.
 * - The function appends the created element to `controlParentElement` and registers the provided click listener.
 * - Note: the current implementation appends the created element twice due to a duplicate append call.
 */
const setBookmarkAttributes = (src, eventListener, controlParentElement) => {
  const controlElement = document.createElement('img')
  controlElement.src = `assets/${src}.png`
  controlElement.title = src.charAt(0).toUpperCase() + src.slice(1)
  // controlElement.className = 'ytp-button bookmark-btn'
  controlElement.style.marginLeft = 'auto'

  controlParentElement.appendChild(controlElement)
  controlElement.addEventListener('click', (event) => { eventListener(event) })

  controlParentElement.appendChild(controlElement)
}

document.addEventListener('DOMContentLoaded', async () => {
  const activeTab = await getCurrentTab()
  const currentVideoId = await getCurrentYouTubeVideoId(activeTab)

  if (currentVideoId) {
    chrome.storage.sync.get([currentVideoId], (result) => {
      const currentBookmarks = JSON.parse(result[currentVideoId] || '[]')

      viewBookmarks(currentVideoId, currentBookmarks)
    })
  } else {
    const container = document.getElementsByClassName('container')[0]
    container.innerHTML = '<div class="title">This is not a YouTube video page.</div>'
  }
})
