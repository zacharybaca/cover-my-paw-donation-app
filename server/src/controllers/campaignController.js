import Campaign from '../models/Campaign.js';
import Verification from '../models/Verification.js';
import Donation from '../models/Donation.js';

// GET /api/campaigns (Public)
export const getAllCampaigns = async (req, res, next) => {
  try {
    const { search, species, urgency, page = 1, limit = 12 } = req.query;

    const filter = { status: 'active' };
    if (species) filter.petSpecies = species;
    if (urgency) filter.urgencyLevel = urgency;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { title: regex },
        { petName: regex },
        { medicalCondition: regex },
        { 'vetClinic.name': regex },
      ];
    }

    const skip = (page - 1) * limit;

    const [campaigns, total] = await Promise.all([
      Campaign.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('ownerId', 'firstName lastName'),
      Campaign.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: campaigns.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/campaigns/my-campaigns (Authenticated Pet Owner / Admin)
export const getMyCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ ownerId: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/campaigns/:id (Public)
export const getCampaignById = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate(
      'ownerId',
      'firstName lastName bio'
    );

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found.',
      });
    }

    const [verification, donations] = await Promise.all([
      Verification.findOne({ campaignId: campaign._id }),
      Donation.find({ campaignId: campaign._id, status: 'succeeded' })
        .sort({ createdAt: -1 })
        .limit(20)
        .select('donorName amount message isAnonymous createdAt'),
    ]);

    return res.status(200).json({
      success: true,
      campaign,
      verification,
      donations,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/campaigns (pet_owner, admin)
export const createCampaign = async (req, res, next) => {
  try {
    const {
      title,
      petName,
      petSpecies,
      petAge,
      medicalCondition,
      story,
      targetAmount,
      coverImageUrl,
      vetClinic,
      urgencyLevel,
    } = req.body;

    const campaign = await Campaign.create({
      title,
      petName,
      petSpecies,
      petAge: petAge || '',
      medicalCondition,
      story,
      targetAmount,
      coverImageUrl: coverImageUrl || '',
      vetClinic,
      urgencyLevel: urgencyLevel || 'standard',
      status: 'draft',
      ownerId: req.user._id, // Derived strictly from verified JWT session
    });

    return res.status(201).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/campaigns/:id/upload-bill (pet_owner [Owner], admin)
export const uploadCampaignBill = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Veterinary bill file (PDF, JPG, or PNG) is required.',
      });
    }

    const { billedAmount, clinicName, clinicPhone, invoiceNumber } = req.body;
    const campaign = req.campaign; // Attached by verifyCampaignOwnership

    const mimeToExt = {
      'application/pdf': 'pdf',
      'image/jpeg': 'jpg',
      'image/png': 'png',
    };
    const fileType = mimeToExt[req.file.mimetype] || 'pdf';

    const verification = await Verification.findOneAndUpdate(
      { campaignId: campaign._id },
      {
        campaignId: campaign._id,
        documentUrl: req.file.path,
        publicId: req.file.filename,
        fileType,
        billedAmount,
        clinicName,
        clinicPhone,
        invoiceNumber: invoiceNumber || '',
        status: 'pending',
        adminNotes: '',
        reviewedBy: null,
        reviewedAt: null,
      },
      { new: true, upsert: true, runValidators: true }
    );

    campaign.status = 'pending_review';
    await campaign.save();

    return res.status(201).json({
      success: true,
      campaign,
      verification,
    });
  } catch (error) {
    next(error);
  }
};
