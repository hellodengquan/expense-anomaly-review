import { describe, it, expect, beforeEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStore, STORAGE_KEY, SCHEMA_VERSION } from '../src/store.js'
import { REVIEW_STATUS } from '../src/mock.js'

beforeEach(() => {
  localStorage.clear()
  console.warn = vi.fn()
})

describe('store localStorage persistence', () => {
  it('状态切换后刷新仍保留（持久化写入 localStorage）', async () => {
    const store1 = createStore()
    const firstRecord = store1.state.records[0]
    expect(firstRecord.status).toBe(REVIEW_STATUS.PENDING)

    store1.updateStatus(firstRecord.id, REVIEW_STATUS.APPROVED)
    await nextTick()

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(stored.schema_version).toBe(SCHEMA_VERSION)
    const storedRecord = stored.records.find(r => r.id === firstRecord.id)
    expect(storedRecord.status).toBe(REVIEW_STATUS.APPROVED)

    const store2 = createStore()
    const restored = store2.state.records.find(r => r.id === firstRecord.id)
    expect(restored.status).toBe(REVIEW_STATUS.APPROVED)
  })

  it('备注新增后刷新仍保留', async () => {
    const store1 = createStore()
    const firstRecord = store1.state.records[0]
    const initialRemarkCount = firstRecord.remarks.length

    const newRemark = {
      author: '测试用户',
      time: '2025-01-15 10:00:00',
      content: '这是一条测试备注',
    }
    store1.addRemark(firstRecord.id, newRemark)
    await nextTick()

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    const storedRecord = stored.records.find(r => r.id === firstRecord.id)
    expect(storedRecord.remarks.length).toBe(initialRemarkCount + 1)
    expect(storedRecord.remarks[storedRecord.remarks.length - 1].content).toBe('这是一条测试备注')

    const store2 = createStore()
    const restored = store2.state.records.find(r => r.id === firstRecord.id)
    expect(restored.remarks.length).toBe(initialRemarkCount + 1)
    expect(restored.remarks[restored.remarks.length - 1].content).toBe('这是一条测试备注')
  })

  it('schema_version 不匹配时清空数据并输出 warn', () => {
    const wrongVersionData = {
      schema_version: 99,
      records: [{ id: 999, expenseNo: 'TEST', status: 'pending', remarks: [] }],
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wrongVersionData))

    const store = createStore()

    expect(console.warn).toHaveBeenCalled()
    const warnMsg = console.warn.mock.calls[0][0]
    expect(warnMsg).toContain('schema_version mismatch')

    const storedAfter = localStorage.getItem(STORAGE_KEY)
    expect(storedAfter).toBeNull()

    expect(store.state.records.length).toBeGreaterThan(0)
    const testRecord = store.state.records.find(r => r.id === 999)
    expect(testRecord).toBeUndefined()
  })

  it('新增异常记录持久化', async () => {
    const store1 = createStore()
    const newRecord = {
      id: 1001,
      expenseNo: 'EX-2025-9999',
      applicant: '测试人',
      department: '测试部',
      amount: '999.99',
      type: '金额异常',
      status: REVIEW_STATUS.PENDING,
      date: '2025/06/13',
      remarks: [],
    }
    store1.addRecord(newRecord)
    await nextTick()

    const store2 = createStore()
    const found = store2.state.records.find(r => r.id === 1001)
    expect(found).toBeDefined()
    expect(found.expenseNo).toBe('EX-2025-9999')
  })
})
