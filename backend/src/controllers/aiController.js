import Request from '../models/Request.js';
import { summarizeRequest, generateHandoverSummary } from '../services/aiService.js';

export const analyzeRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const ai = await summarizeRequest(request.title, request.description);
    request.aiSummary = ai.summary;
    request.aiClassification = ai.classification;
    request.aiSuggestedPriority = ai.suggestedPriority;
    if (!req.body.keepPriority) {
      request.priority = ai.suggestedPriority || request.priority;
    }
    await request.save();

    res.json({ request, ai });
  } catch (err) {
    next(err);
  }
};

export const getAIInsights = async (req, res, next) => {
  try {
    const requests = await Request.find()
      .sort('-createdAt')
      .limit(50)
      .select('requestId title description status priority aiSummary aiClassification department type');

    const byClassification = requests.reduce((acc, r) => {
      const key = r.aiClassification || 'Unclassified';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const criticalPending = requests.filter(
      (r) => (r.aiSuggestedPriority === 'Critical' || r.priority === 'Critical') && !['Resolved', 'Closed'].includes(r.status)
    ).length;

    res.json({
      totalAnalyzed: requests.filter((r) => r.aiSummary).length,
      byClassification: Object.entries(byClassification).map(([name, value]) => ({ name, value })),
      criticalPending,
      recentSummaries: requests.filter((r) => r.aiSummary).slice(0, 10),
    });
  } catch (err) {
    next(err);
  }
};

export const generateHandover = async (req, res, next) => {
  try {
    const requests = await Request.find(req.body.filter || {}).limit(20);
    const result = await generateHandoverSummary(requests);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
