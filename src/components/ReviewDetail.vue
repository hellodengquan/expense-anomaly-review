<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="detail-panel">
      <div class="panel-header">
        <h2>复核详情</h2>
        <button class="btn-close" @click="$emit('close')">&times;</button>
      </div>

      <div class="panel-body">
        <section class="info-section">
          <h3>基本信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">单号</span>
              <span class="value mono">{{ record.expenseNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">申请人</span>
              <span class="value">{{ record.applicant }}</span>
            </div>
            <div class="info-item">
              <span class="label">部门</span>
              <span class="value">{{ record.department }}</span>
            </div>
            <div class="info-item">
              <span class="label">金额</span>
              <span class="value amount">{{ Number(record.amount).toLocaleString() }} 元</span>
            </div>
            <div class="info-item">
              <span class="label">异常类型</span>
              <span class="value"><span class="type-tag">{{ record.type }}</span></span>
            </div>
            <div class="info-item">
              <span class="label">日期</span>
              <span class="value">{{ record.date }}</span>
            </div>
            <div class="info-item">
              <span class="label">当前状态</span>
              <span class="value"><span class="status-tag" :class="record.status">{{ STATUS_LABELS[record.status] }}</span></span>
            </div>
          </div>
        </section>

        <section class="flow-section">
          <h3>状态流转</h3>
          <div class="flow-steps">
            <div class="step" :class="{ done: stepDone('pending') }">
              <div class="step-dot"></div>
              <span>待复核</span>
            </div>
            <div class="step-line" :class="{ done: stepDone('approved') || stepDone('rejected') }"></div>
            <div class="step" :class="{ done: stepDone('approved'), rejected: record.status === REVIEW_STATUS.REJECTED }">
              <div class="step-dot"></div>
              <span>{{ record.status === REVIEW_STATUS.REJECTED ? '已驳回' : '已通过' }}</span>
            </div>
          </div>
        </section>

        <section class="remark-section">
          <h3>备注记录</h3>
          <div class="remark-timeline" v-if="record.remarks.length">
            <div class="remark-item" v-for="(rm, idx) in record.remarks" :key="idx">
              <div class="remark-dot"></div>
              <div class="remark-content">
                <div class="remark-meta">
                  <span class="remark-author">{{ rm.author }}</span>
                  <span class="remark-time">{{ rm.time }}</span>
                </div>
                <p class="remark-text">{{ rm.content }}</p>
              </div>
            </div>
          </div>
          <div v-else class="no-remark">暂无备注</div>
        </section>

        <section class="action-section" v-if="record.status === REVIEW_STATUS.PENDING">
          <h3>复核操作</h3>
          <textarea
            v-model="remarkInput"
            class="remark-input"
            placeholder="输入复核备注（可选）"
            rows="3"
          ></textarea>
          <div class="action-buttons">
            <button class="btn btn-approve" @click="submit(REVIEW_STATUS.APPROVED)">通过</button>
            <button class="btn btn-reject" @click="submit(REVIEW_STATUS.REJECTED)">驳回</button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { REVIEW_STATUS, STATUS_LABELS } from '../mock.js'

const props = defineProps({
  record: { type: Object, required: true },
})
const emit = defineEmits(['close', 'submit'])

const remarkInput = ref('')

function stepDone(step) {
  if (step === 'pending') return true
  if (step === 'approved') return props.record.status === REVIEW_STATUS.APPROVED || props.record.status === REVIEW_STATUS.REJECTED
  return false
}

function submit(status) {
  emit('submit', {
    id: props.record.id,
    status,
    remark: remarkInput.value,
  })
  remarkInput.value = ''
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: flex-end;
  z-index: 100;
  animation: fadeIn .2s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.detail-panel {
  width: 520px;
  max-width: 100%;
  background: #fff;
  display: flex;
  flex-direction: column;
  animation: slideIn .25s ease-out;
}

@keyframes slideIn {
  from { transform: translateX(40px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e6eb;
}

.panel-header h2 {
  font-size: 17px;
  font-weight: 600;
}

.btn-close {
  background: none;
  border: none;
  font-size: 22px;
  color: #86909c;
  cursor: pointer;
  line-height: 1;
  padding: 4px;
  border-radius: 4px;
  transition: all .15s;
}

.btn-close:hover {
  background: #f2f3f5;
  color: #1d2129;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.info-section,
.flow-section,
.remark-section,
.action-section {
  margin-bottom: 28px;
}

.info-section h3,
.flow-section h3,
.remark-section h3,
.action-section h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 14px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.label {
  font-size: 12px;
  color: #86909c;
}

.value {
  font-size: 14px;
  font-weight: 500;
}

.mono {
  font-family: "SF Mono", "Fira Code", monospace;
  color: #165dff;
}

.amount {
  color: #ff7d00;
}

.type-tag {
  display: inline-block;
  padding: 2px 8px;
  background: #fff7e8;
  color: #ff7d00;
  border-radius: 4px;
  font-size: 12px;
}

.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.status-tag.pending {
  background: #fff7e8;
  color: #ff7d00;
}

.status-tag.approved {
  background: #e8ffea;
  color: #00b42a;
}

.status-tag.rejected {
  background: #ffece8;
  color: #f53f3f;
}

.flow-steps {
  display: flex;
  align-items: center;
  gap: 0;
}

.step {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #c9cdd4;
  transition: color .3s;
}

.step.done {
  color: #00b42a;
}

.step.rejected {
  color: #f53f3f;
}

.step-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #c9cdd4;
  background: #fff;
  transition: all .3s;
}

.step.done .step-dot {
  border-color: #00b42a;
  background: #00b42a;
}

.step.rejected .step-dot {
  border-color: #f53f3f;
  background: #f53f3f;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e5e6eb;
  margin: 0 8px;
  transition: background .3s;
}

.step-line.done {
  background: #00b42a;
}

.remark-timeline {
  position: relative;
  padding-left: 20px;
}

.remark-item {
  position: relative;
  padding-bottom: 18px;
  display: flex;
  gap: 12px;
}

.remark-item:last-child {
  padding-bottom: 0;
}

.remark-dot {
  position: absolute;
  left: -20px;
  top: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #165dff;
}

.remark-item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: -17px;
  top: 18px;
  bottom: 0;
  width: 2px;
  background: #e5e6eb;
}

.remark-content {
  flex: 1;
}

.remark-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 4px;
}

.remark-author {
  color: #1d2129;
  font-weight: 500;
}

.remark-time {
  color: #c9cdd4;
}

.remark-text {
  font-size: 13px;
  color: #4e5969;
  line-height: 1.5;
}

.no-remark {
  font-size: 13px;
  color: #c9cdd4;
}

.remark-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 13px;
  resize: vertical;
  outline: none;
  transition: border-color .2s;
  font-family: inherit;
}

.remark-input:focus {
  border-color: #165dff;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 14px;
}

.btn {
  flex: 1;
  padding: 10px 0;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all .2s;
}

.btn-approve {
  background: #00b42a;
  color: #fff;
}

.btn-approve:hover {
  background: #009a29;
}

.btn-reject {
  background: #fff;
  color: #f53f3f;
  border: 1px solid #f53f3f;
}

.btn-reject:hover {
  background: #f53f3f;
  color: #fff;
}
</style>
