let applabTimedLoopNextId = 1
const applabTimedLoopHandleById = new Map()

let applabSoundNextId = 1
const applabSoundById = new Map()

const applabTableByName = new Map()

function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getTime() {
  return Date.now()
}

function onEvent(id, type, callback) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  element.addEventListener(type, function (nativeEvent) {
    const elementRect = element.getBoundingClientRect()
    const eventObject = {
      type: nativeEvent.type,
      targetId: id,
      x: typeof nativeEvent.clientX === "number" ? Math.round(nativeEvent.clientX - elementRect.left) : undefined,
      y: typeof nativeEvent.clientY === "number" ? Math.round(nativeEvent.clientY - elementRect.top) : undefined,
      key: nativeEvent.key,
      altKey: nativeEvent.altKey,
      ctrlKey: nativeEvent.ctrlKey,
      shiftKey: nativeEvent.shiftKey,
      metaKey: nativeEvent.metaKey
    }
    callback(eventObject)
  })
}

function setPosition(id, x, y, width, height) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if (!element.style.position) element.style.position = "absolute"
  element.style.left = x + "px"
  element.style.top = y + "px"

  if (width !== undefined) element.style.width = width + "px"
  if (height !== undefined) element.style.height = height + "px"
}

function showElement(id) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)
  element.style.display = ""
  element.hidden = false
}

function hideElement(id) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)
  element.style.display = "none"
  element.hidden = true
}

function setScreen(screenId) {
  const allScreens = document.querySelectorAll(".screen")
  if (allScreens.length === 0) {
    showElement(screenId)
    return
  }

  for (const screenElement of allScreens) {
    screenElement.style.display = "none"
    screenElement.hidden = true
  }

  const activeScreen = document.getElementById(screenId)
  if (!activeScreen) throw new Error("Missing screen id: " + screenId)
  activeScreen.style.display = ""
  activeScreen.hidden = false
}

function setStyle(id, cssText) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)
  element.style.cssText += ";" + String(cssText)
}

function setText(id, text) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if ("value" in element) {
    element.value = String(text)
    return
  }

  element.textContent = String(text)
}

function getText(id) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if ("value" in element) return String(element.value)
  return String(element.textContent || "")
}

function setNumber(id, number) {
  setText(id, number)
}

function getNumber(id) {
  const text = getText(id)
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : 0
}

function setImageURL(id, url) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if (element.tagName && element.tagName.toLowerCase() === "img") {
    element.src = String(url)
    return
  }

  element.style.backgroundImage = 'url("' + String(url) + '")'
  element.style.backgroundSize = "cover"
  element.style.backgroundPosition = "center"
}

function innerHTML(id, html) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)
  element.innerHTML = String(html)
}

function setProperty(id, property, value) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if (property === "text") {
    setText(id, value)
    return
  }

  if (property === "value") {
    if ("value" in element) element.value = value
    return
  }

  if (property === "checked") {
    element.checked = Boolean(value)
    return
  }

  if (property === "hidden") {
    if (value) hideElement(id)
    else showElement(id)
    return
  }

  if (property === "image") {
    setImageURL(id, value)
    return
  }

  if (property === "x" || property === "y" || property === "width" || property === "height") {
    const x = property === "x" ? Number(value) : element.offsetLeft
    const y = property === "y" ? Number(value) : element.offsetTop
    const width = property === "width" ? Number(value) : element.offsetWidth
    const height = property === "height" ? Number(value) : element.offsetHeight
    setPosition(id, x, y, width, height)
    return
  }

  if (property === "background-color") {
    element.style.backgroundColor = String(value)
    return
  }

  if (property === "text-color") {
    element.style.color = String(value)
    return
  }

  if (property === "font-size") {
    const textValue = String(value)
    element.style.fontSize = /[a-z%]/i.test(textValue) ? textValue : textValue + "px"
    return
  }

  if (property === "border-color") {
    element.style.borderColor = String(value)
    return
  }

  if (property === "border-width") {
    const textValue = String(value)
    element.style.borderWidth = /[a-z%]/i.test(textValue) ? textValue : textValue + "px"
    if (!element.style.borderStyle) element.style.borderStyle = "solid"
    return
  }

  if (property === "border-radius") {
    const textValue = String(value)
    element.style.borderRadius = /[a-z%]/i.test(textValue) ? textValue : textValue + "px"
    return
  }

  element.setAttribute(property, String(value))
}

function getProperty(id, property) {
  const element = document.getElementById(id)
  if (!element) throw new Error("Missing element id: " + id)

  if (property === "text") return getText(id)

  if (property === "value") {
    if ("value" in element) return element.value
    return element.textContent || ""
  }

  if (property === "checked") return Boolean(element.checked)

  if (property === "hidden") return Boolean(element.hidden || element.style.display === "none")

  if (property === "image") {
    if (element.tagName && element.tagName.toLowerCase() === "img") return element.src
    return element.style.backgroundImage || ""
  }

  if (property === "x") return element.offsetLeft
  if (property === "y") return element.offsetTop
  if (property === "width") return element.offsetWidth
  if (property === "height") return element.offsetHeight

  if (property === "background-color") return getComputedStyle(element).backgroundColor
  if (property === "text-color") return getComputedStyle(element).color
  if (property === "font-size") return getComputedStyle(element).fontSize

  const attributeValue = element.getAttribute(property)
  if (attributeValue !== null) return attributeValue
  return undefined
}

function write(text) {
  console.log(text)
}

function timedLoop(ms, callback) {
  const loopId = applabTimedLoopNextId
  applabTimedLoopNextId += 1

  const handle = setInterval(function () {
    callback()
  }, ms)

  applabTimedLoopHandleById.set(loopId, handle)
  return loopId
}

function stopTimedLoop(loop) {
  if (loop === undefined) {
    for (const [loopId, handle] of applabTimedLoopHandleById.entries()) {
      clearInterval(handle)
      applabTimedLoopHandleById.delete(loopId)
    }
    return
  }

  const handle = applabTimedLoopHandleById.get(loop)
  if (!handle) return
  clearInterval(handle)
  applabTimedLoopHandleById.delete(loop)
}

function playSound(url, loop) {
  const soundId = applabSoundNextId
  applabSoundNextId += 1

  const audio = new Audio(String(url))
  audio.loop = Boolean(loop)
  audio.play()

  applabSoundById.set(soundId, audio)
  return soundId
}

function stopSound(soundId) {
  if (soundId === undefined) {
    for (const [id, audio] of applabSoundById.entries()) {
      audio.pause()
      audio.currentTime = 0
      applabSoundById.delete(id)
    }
    return
  }

  const audio = applabSoundById.get(soundId)
  if (!audio) return
  audio.pause()
  audio.currentTime = 0
  applabSoundById.delete(soundId)
}

function open(url) {
  window.open(String(url), "_blank", "noopener,noreferrer")
}

function startWebRequest(url, callback) {
  fetch(String(url))
    .then(function (response) {
      const contentType = response.headers.get("content-type") || ""
      return response.text().then(function (text) {
        callback(response.status, contentType, text)
      })
    })
    .catch(function (error) {
      const message = error && error.message ? error.message : String(error)
      callback(0, "error", message)
    })
}

function setKeyValue(key, value, callback) {
  localStorage.setItem(String(key), JSON.stringify(value))
  if (typeof callback === "function") setTimeout(callback, 0)
}

function getKeyValue(key, callback) {
  const rawValue = localStorage.getItem(String(key))
  let parsedValue = null

  if (rawValue !== null) {
    try {
      parsedValue = JSON.parse(rawValue)
    } catch (error) {
      parsedValue = rawValue
    }
  }

  setTimeout(function () {
    callback(parsedValue)
  }, 0)
}

function deleteKeyValue(key, callback) {
  localStorage.removeItem(String(key))
  if (typeof callback === "function") setTimeout(callback, 0)
}

function appendItem(list, item) {
  list.push(item)
}

function insertItem(list, index, item) {
  list.splice(index, 0, item)
}

function removeItem(list, index) {
  list.splice(index, 1)
}

function _applabGetTable(table) {
  const tableName = String(table)
  let tableObject = applabTableByName.get(tableName)

  if (!tableObject) {
    tableObject = { nextId: 1, records: [] }
    applabTableByName.set(tableName, tableObject)
  }

  return tableObject
}

function createRecord(table, record, callback) {
  const tableObject = _applabGetTable(table)
  const recordObject = Object.assign({}, record)

  if (recordObject.id === undefined || recordObject.id === null) {
    recordObject.id = tableObject.nextId
    tableObject.nextId += 1
  }

  tableObject.records.push(recordObject)

  if (typeof callback === "function") {
    setTimeout(function () {
      callback(Object.assign({}, recordObject))
    }, 0)
  }
}

function readRecords(table, searchTerms, callback) {
  if (typeof searchTerms === "function") {
    callback = searchTerms
    searchTerms = {}
  }

  const tableObject = _applabGetTable(table)
  const termsObject = searchTerms || {}

  const results = tableObject.records
    .filter(function (recordObject) {
      const keys = Object.keys(termsObject)
      for (const key of keys) {
        if (recordObject[key] !== termsObject[key]) return false
      }
      return true
    })
    .map(function (recordObject) {
      return Object.assign({}, recordObject)
    })

  setTimeout(function () {
    callback(results)
  }, 0)
}

function updateRecord(table, record, callback) {
  const tableObject = _applabGetTable(table)
  const recordObject = Object.assign({}, record)

  let updatedRecord = null
  for (let index = 0; index < tableObject.records.length; index += 1) {
    if (tableObject.records[index].id === recordObject.id) {
      tableObject.records[index] = Object.assign({}, tableObject.records[index], recordObject)
      updatedRecord = Object.assign({}, tableObject.records[index])
      break
    }
  }

  if (typeof callback === "function") {
    setTimeout(function () {
      callback(updatedRecord)
    }, 0)
  }
}

function deleteRecord(table, record, callback) {
  const tableObject = _applabGetTable(table)
  const recordId = record && typeof record === "object" ? record.id : record

  let deleted = false
  for (let index = 0; index < tableObject.records.length; index += 1) {
    if (tableObject.records[index].id === recordId) {
      tableObject.records.splice(index, 1)
      deleted = true
      break
    }
  }

  if (typeof callback === "function") {
    setTimeout(function () {
      callback(deleted)
    }, 0)
  }
}

function getColumn(table, column, callback) {
  const tableObject = _applabGetTable(table)
  const columnName = String(column)

  const list = tableObject.records.map(function (recordObject) {
    return recordObject[columnName]
  })

  if (typeof callback === "function") {
    setTimeout(function () {
      callback(list.slice())
    }, 0)
    return
  }

  return list
}
