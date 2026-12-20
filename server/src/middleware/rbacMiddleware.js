import Campaign from '../models/Campaign.js';

// Role authorization guard: enforces that req.user matches an allowed role
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user ? req.user.role : 'Guest'}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

// Campaign ownership guard: ensures pet owners can only modify their own campaigns
export const verifyCampaignOwnership = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found.',
      });
    }

    if (campaign.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You do not own this campaign.',
      });
    }

    req.campaign = campaign;
    next();
  } catch (error) {
    next(error);
  }
};
