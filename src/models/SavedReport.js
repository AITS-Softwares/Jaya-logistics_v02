import mongoose from 'mongoose';
import branchScopePlugin from '@/lib/branchScopePlugin';

// Shared by billing routes and the encryption registry. Keeping the schema
// independent of a route lets native readers use the same storage policy.
const savedReportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  billNumber: { type: String, default: '' },
  subCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCompany', default: null },
  subCompanyCode: { type: String, default: '' },
  issuer: { type: Object, default: {} },
  clientSnapshot: { type: Object, default: {} },
  filters: { type: Object, required: true },
  data: { type: Array, required: true },
  summary: { type: Object, required: true },
  totalRecords: { type: Number, default: 0 },
  selectedRecords: { type: Number, default: 0 },
  generatedAt: { type: Date, default: Date.now },
  generatedBy: { type: String, default: '' },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyUser' },
});
savedReportSchema.plugin(branchScopePlugin, { model: 'SavedReport' });
export default mongoose.models.SavedReport || mongoose.model('SavedReport', savedReportSchema);
