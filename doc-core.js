// ============================================================
// DOCUMENT GENERATOR CORE MODULE (Invoices / Quotes / Challans)
// ============================================================
const RC_DOC_CORE = {
  apiEndpoint: '/.netlify/functions/create-doc',
  formatINR(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(amount || 0));
  },
  generateRef(prefix = 'RC-DOC') {
    return `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  },
};
