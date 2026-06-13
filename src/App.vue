<template>
  <div class="app">
    <header class="app-header">
      <h1>费用异常复核</h1>
      <span class="subtitle">Expense Anomaly Review</span>
    </header>
    <main class="app-main">
      <AnomalyList
        :records="records"
        @select="openDetail"
      />
      <ReviewDetail
        v-if="selectedRecord"
        :record="selectedRecord"
        @close="selectedRecord = null"
        @submit="handleReview"
      />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AnomalyList from './components/AnomalyList.vue'
import ReviewDetail from './components/ReviewDetail.vue'
import { generateMockData, REVIEW_STATUS } from './mock.js'

const records = ref(generateMockData())
const selectedRecord = ref(null)

function openDetail(record) {
  selectedRecord.value = record
}

function handleReview({ id, status, remark }) {
  const target = records.value.find(r => r.id === id)
  if (!target) return
  target.status = status
  target.remarks.push({
    author: '当前用户',
    time: new Date().toLocaleString('zh-CN'),
    content: remark || (status === REVIEW_STATUS.APPROVED ? '复核通过' : '驳回'),
  })
  selectedRecord.value = null
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  background: #f0f2f5;
  color: #1d2129;
  line-height: 1.6;
}

.app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.app-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 24px;
}

.app-header h1 {
  font-size: 22px;
  font-weight: 600;
  color: #1d2129;
}

.subtitle {
  font-size: 13px;
  color: #86909c;
}

.app-main {
  position: relative;
}
</style>
