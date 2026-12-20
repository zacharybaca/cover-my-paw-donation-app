import Campaign from '../models/Campaign.js';
import Verification from '../models/Verification.js';

// GET /api/admin/pending (admin)
export const getPendingVerifications = async (req, res, next) => {
  try {
    const queue = await Verification.find({ status: 'pending' })
      .sort({ createdAt: 1 }) // Oldest submissions reviewed first
      .populate({
        path: 'campaignId',
        populate: { path: 'ownerId', select: 'firstName lastName email phone' },
      });

    return res.status(200).json({
      success: true,
      count: queue.length,
      data: queue,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/verify/:campaignId (admin)
export const reviewCampaignBill = async (req, res, next) => {
  try {
    const { campaignId } = req.params;
    const { status, adminNotes = '' } = req.body;

    const [campaign, verification] = await Promise.all([
      Campaign.findById(campaignId),
      Verification.findOne({ campaignId }),
    ]);

    if (!campaign || !verification) {
      return res.status(404).json({
        success: false,
        message: 'Campaign or verification record not found.',
      });
    }

    verification.status = status;
    verification.adminNotes = adminNotes;
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();
    await verification.save();

    campaign.status = status === 'approved' ? 'active' : 'draft';
    await campaign.save();

    return res.status(200).json({
      success: true,
      campaign,
      verification,
    });
  } catch (error) {
    next(error);
  }
};
