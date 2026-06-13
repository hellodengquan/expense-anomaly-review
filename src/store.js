import { reactive, watch } from 'vue'
import { generateMockData } from './mock.js'

const STORAGE_KEY = 'expenseReview'
const SCHEMA_VERSION = 1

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
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schema_version: SCHEMA_VERSION, records })
    )
  } catch (e) {
    console.warn('[expenseReview] Failed to save to localStorage.', e)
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
