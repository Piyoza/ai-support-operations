import Request from '../models/Request.js';
import Report from '../models/Report.js';
import { buildCSV, buildPDFBuffer } from '../services/reportService.js';
import { generateHandoverSummary } from '../services/aiService.js';
import { logActivity } from '../utils/activityLogger.js';

export const generateReport = async (req, res, next) => {
  try {
    const { reportType, requestIds, title, notes, summary } = req.body;
    const filter = { createdBy: req.user._id };
    if (req.user.role === 'admin') delete filter.createdBy;
    if (requestIds?.length) filter._id = { $in: requestIds };

    const requests = await Request.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-updatedAt');

    let reportData = { requests: requests.map((r) => ({
      requestId: r.requestId,
      title: r.title,
      status: r.status,
      priority: r.priority,
      type: r.type,
      department: r.department,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
    })), generatedAt: new Date() };
    if (notes !== undefined) reportData.notes = notes;
    if (summary !== undefined) reportData.summary = summary;

    if (reportType === 'handover') {
      const handover = await generateHandoverSummary(requests);
      reportData.handoverDocument = handover.handoverDocument;
      reportData.fromAI = handover.fromAI;
    }

    if (reportType === 'activity_summary') {
      reportData.summary = {
        total: requests.length,
        byStatus: requests.reduce((acc, r) => {
          acc[r.status] = (acc[r.status] || 0) + 1;
          return acc;
        }, {}),
      };
    }

    const report = await Report.create({
      generatedBy: req.user._id,
      reportType,
      title: title || `${reportType} - ${new Date().toLocaleDateString()}`,
      reportData,
      requestIds: requests.map((r) => r._id),
    });

    await logActivity({
      user: req.user._id,
      action: 'REPORT_GENERATED',
      entityType: 'Report',
      entityId: report._id,
      ipAddress: req.ip,
    });

    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { generatedBy: req.user._id };
    const reports = await Report.find(filter)
      .populate('generatedBy', 'name email')
      .sort('-createdAt');
    res.json(reports);
  } catch (err) {
    next(err);
  }
};

export const exportReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const format = req.query.format || 'csv';
    const rows = report.reportData.requests || [];

    if (format === 'csv') {
      const headers = ['requestId', 'title', 'status', 'priority', 'type', 'department', 'createdAt'];
      const csv = buildCSV(rows, headers);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=report-${report._id}.csv`);
      return res.send(csv);
    }

    if (format === 'pdf') {
      const sections = [
        { heading: report.title, content: `Report Type: ${report.reportType}` },
        {
          heading: 'Requests',
          table: rows.map((r) => `${r.requestId} | ${r.title} | ${r.status} | ${r.priority}`),
        },
      ];
      if (report.reportData.handoverDocument) {
        sections.push({ heading: 'Handover', content: report.reportData.handoverDocument });
      }
      const buffer = await buildPDFBuffer(report.title, sections);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=report-${report._id}.pdf`);
      return res.send(buffer);
    }

    res.json(report.reportData);
  } catch (err) {
    next(err);
  }
};
