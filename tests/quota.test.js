import { describe, it, expect, beforeEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { createStore, STORAGE_KEY, SCHEMA_VERSION } from '../src/store.js'
import { REVIEW_STATUS } from '../src/mock.js'
import bus from '../src/eventBus.js'
import App from '../src/App.vue'

beforeEach(() => {
  localStorage.clear()
  bus.clear()
  console.warn = vi.fn()
})

function simulateQuotaExceeded() {
  const originalSetItem = localStorage.setItem
  vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
    if (key === STORAGE_KEY) {
      const err = new DOMException('QuotaExceededError', 'QuotaExceededError')
      err.name = 'QuotaExceededError'
      err.code = 22
      throw err
    }
    originalSetItem.call(localStorage, key, value)
  })
}

describe('QuotaExceededError handling', () => {
  it('异常捕获后界面提示出现（事件总线触发）', async () => {
    simulateQuotaExceeded()

    const quotaEventPromise = new Promise(resolve => {
      bus.on('quota_exceeded', (payload) => resolve(payload))
    })

    const store = createStore()
    const firstRecord = store.state.records[0]
    store.updateStatus(firstRecord.id, REVIEW_STATUS.APPROVED)
    await nextTick()

    const payload = await quotaEventPromise
    expect(payload.message).toContain('存储空间已满')
    expect(payload.message).toContain('刷新前当前状态仍可继续查看')
  })

  it('控制台 warn 内容包含 quota_exceeded 标识', async () => {
    simulateQuotaExceeded()

    const store = createStore()
    const firstRecord = store.state.records[0]
    store.updateStatus(firstRecord.id, REVIEW_STATUS.APPROVED)
    await nextTick()

    expect(console.warn).toHaveBeenCalled()
    const warnCalls = console.warn.mock.calls
    const hasQuotaTag = warnCalls.some(call =>
      call.some(arg => typeof arg === 'string' && arg.includes('quota_exceeded'))
    )
    expect(hasQuotaTag).toBe(true)
  })

  it('异常捕获后内存状态仍可读，不抛出错误中断页面', async () => {
    simulateQuotaExceeded()

    const store = createStore()
    const firstRecord = store.state.records[0]
    const initialStatus = firstRecord.status

    expect(() => {
      store.updateStatus(firstRecord.id, REVIEW_STATUS.APPROVED)
    }).not.toThrow()

    await nextTick()

    expect(store.state.records[0].status).toBe(REVIEW_STATUS.APPROVED)
    expect(store.state.records.length).toBeGreaterThan(0)

    const readRecord = store.getRecord(firstRecord.id)
    expect(readRecord).toBeDefined()
    expect(readRecord.status).toBe(REVIEW_STATUS.APPROVED)

    const remark = { author: 'test', time: 'now', content: 'test remark' }
    expect(() => {
      store.addRemark(firstRecord.id, remark)
    }).not.toThrow()
    await nextTick()
    expect(readRecord.remarks[readRecord.remarks.length - 1].content).toBe('test remark')

    expect(() => {
      store.addRecord({
        id: 9999,
        expenseNo: 'EX-TEST-0001',
        applicant: '测试',
        department: '测试部',
        amount: '100',
        type: '金额异常',
        status: REVIEW_STATUS.PENDING,
        date: '2025/06/13',
        remarks: [],
      })
    }).not.toThrow()
    await nextTick()
    expect(store.state.records[0].id).toBe(9999)
  })

  it('mount App 后触发 quota_exceeded 事件时通知条可见', async () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          AnomalyList: {
            template: '<div class="list-stub"></div>',
            emits: ['select'],
          },
          ReviewDetail: {
            template: '<div class="detail-stub"></div>',
            props: ['record'],
            emits: ['close', 'submit'],
          },
        },
      },
    })

    await nextTick()
    expect(wrapper.find('.notification-bar').exists()).toBe(false)

    bus.emit('quota_exceeded', {
      message: '浏览器存储空间已满，当前操作无法持久化保存。',
    })
    await nextTick()

    expect(wrapper.find('.notification-bar').exists()).toBe(true)
    expect(wrapper.find('.notification-bar').text()).toContain('存储空间已满')

    await wrapper.find('.notif-close').trigger('click')
    await nextTick()
    expect(wrapper.find('.notification-bar').exists()).toBe(false)
  })
})
