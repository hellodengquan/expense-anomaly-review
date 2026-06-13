import { reactive, watch } from 'vue'
import { generateMockData } from './mock.js'
import bus from './eventBus.js'

const STORAGE_KEY = 'expenseReview'
const SCHEMA_VERSION = 1

function isQuotaError(e) {
  return (
    e instanceof DOMException &&
    (e.name === 'QuotaExceededError' ||
      e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      e.name === 'SecurityError')
  )
}

function loadFromStorage() {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data.schema_version !== SCHEMA_VERSION) {
      console.warn(`[expenseReview] schema_version mismatch: expected ${SCHEMA_VERSION}, got ${data.schema_version}. Clearing data.`)
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return data.records
  } catch (e) {
    console.warn('[expenseReview] Failed to parse stored data, falling back to mock.', e)
    return null
  }
}

function saveToStorage(records) {
  if (typeof localStorage === 'undefined') return
  try {
    const payload = JSON.stringify({ schema_version: SCHEMA_VERSION, records })
    localStorage.setItem(STORAGE_KEY, payload)
  } catch (e) {
    if (isQuotaError(e)) {
      const message = '浏览器存储空间已满，当前操作无法持久化保存。请清理浏览器缓存或使用非隐私模式。刷新前当前状态仍可继续查看。'
      console.warn('[expenseReview] quota_exceeded: Failed to save to localStorage due to quota exceeded or private browsing mode.', e)
      bus.emit('quota_exceeded', { message, error: e })
    } else {
      console.warn('[expenseReview] Failed to save to localStorage.', e)
    }
  }
}

function createStore() {
  const stored = loadFromStorage()
  const state = reactive({
    records: stored || generateMockData(),
  })

  watch(
    () => state.records,
    (val) => {
      saveToStorage(val)
    },
    { deep: true }
  )

  function updateStatus(id, status) {
    const target = state.records.find(r => r.id === id)
    if (target) target.status = status
  }

  function addRemark(id, remark) {
    const target = state.records.find(r => r.id === id)
    if (target) target.remarks.push(remark)
  }

  function addRecord(record) {
    state.records.unshift(record)
  }

  function getRecord(id) {
    return state.records.find(r => r.id === id)
  }

  function clearStorage() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
    }
    state.records = generateMockData()
  }

  return { state, updateStatus, addRemark, addRecord, getRecord, clearStorage }
}

export { createStore, STORAGE_KEY, SCHEMA_VERSION }
