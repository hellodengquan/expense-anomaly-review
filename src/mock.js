const ANOMALY_TYPES = ['金额异常', '重复报销', '科目错配', '超标报销', '连号发票']

const REVIEW_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

const STATUS_LABELS = {
  [REVIEW_STATUS.PENDING]: '待复核',
  [REVIEW_STATUS.APPROVED]: '已通过',
  [REVIEW_STATUS.REJECTED]: '已驳回',
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

const NAMES = ['张伟', '李娜', '王强', '赵敏', '孙磊', '周洁', '吴鹏', '郑芳', '陈刚', '林丽']
const DEPARTMENTS = ['市场部', '销售部', '研发部', '行政部', '财务部', '人事部']

function generateMockData(count = 30) {
  const records = []
  for (let i = 1; i <= count; i++) {
    const status = randomItem([REVIEW_STATUS.PENDING, REVIEW_STATUS.PENDING, REVIEW_STATUS.PENDING, REVIEW_STATUS.APPROVED, REVIEW_STATUS.REJECTED])
    const remarks = []
    if (status !== REVIEW_STATUS.PENDING) {
      remarks.push({
        author: '复核员-刘洋',
        time: randomDate(new Date(2025, 5, 1), new Date(2025, 5, 10)).toLocaleString('zh-CN'),
        content: status === REVIEW_STATUS.APPROVED ? '核实无误，同意通过' : '金额与实际不符，驳回修改',
      })
    }
    if (status === REVIEW_STATUS.REJECTED && Math.random() > 0.5) {
      remarks.push({
        author: randomItem(NAMES),
        time: randomDate(new Date(2025, 5, 11), new Date(2025, 5, 13)).toLocaleString('zh-CN'),
        content: '已补充说明，重新提交',
      })
    }
    records.push({
      id: i,
      expenseNo: `EX-2025-${String(i).padStart(4, '0')}`,
      applicant: randomItem(NAMES),
      department: randomItem(DEPARTMENTS),
      amount: (Math.random() * 9500 + 500).toFixed(2),
      type: randomItem(ANOMALY_TYPES),
      status,
      date: randomDate(new Date(2025, 0, 1), new Date(2025, 5, 13)).toLocaleDateString('zh-CN'),
      remarks,
    })
  }
  return records
}

export { ANOMALY_TYPES, REVIEW_STATUS, STATUS_LABELS, generateMockData }
