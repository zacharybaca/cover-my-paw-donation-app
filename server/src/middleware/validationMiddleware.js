import { body, param, query, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400);
  throw new Error(errors.array()[0].msg);
};

const nonEmptyTrimmed = (field, label) =>
  body(field).isString().trim().notEmpty().withMessage(`${label} is required`);

const validateMongoId = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),
  handleValidationErrors,
];

// ============================================================================
// Auth Validators
// ============================================================================

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  nonEmptyTrimmed('password', 'Password'),
  handleValidationErrors,
];

const validateRegistration = [
  nonEmptyTrimmed('firstName', 'First name'),
  nonEmptyTrimmed('lastName', 'Last name'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('phone')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone number is too long'),
  body('role')
    .optional()
    .isIn(['pet_owner', 'donor'])
    .withMessage('Role must be pet_owner or donor'),
  handleValidationErrors,
];

const validateForgotPassword = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  handleValidationErrors,
];

const validateResetPassword = [
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  handleValidationErrors,
];

// ============================================================================
// Campaign Validators
// ============================================================================

const validateCampaignPayload = [
  nonEmptyTrimmed('title', 'Campaign title')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  nonEmptyTrimmed('petName', 'Pet name'),
  body('petSpecies')
    .isIn(['dog', 'cat', 'bird', 'rabbit', 'other'])
    .withMessage('Pet species must be dog, cat, bird, rabbit, or other'),
  body('petAge')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Pet age cannot exceed 40 characters'),
  nonEmptyTrimmed('medicalCondition', 'Medical condition'),
  nonEmptyTrimmed('story', 'Campaign story')
    .isLength({ min: 50 })
    .withMessage('Story must be at least 50 characters'),
  body('targetAmount')
    .isFloat({ min: 25 })
    .withMessage('Target amount must be at least $25')
    .toFloat(),
  nonEmptyTrimmed('vetClinic.name', 'Veterinary clinic name'),
  nonEmptyTrimmed('vetClinic.phone', 'Veterinary clinic phone'),
  body('vetClinic.address')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 250 })
    .withMessage('Clinic address cannot exceed 250 characters'),
  body('urgencyLevel')
    .optional()
    .isIn(['standard', 'urgent', 'critical'])
    .withMessage('Urgency level must be standard, urgent, or critical'),
  handleValidationErrors,
];

const validateCampaignQuery = [
  query('search').optional().isString().trim().isLength({ max: 120 }),
  query('species')
    .optional()
    .isIn(['dog', 'cat', 'bird', 'rabbit', 'other'])
    .withMessage('Invalid pet species filter'),
  query('urgency')
    .optional()
    .isIn(['standard', 'urgent', 'critical'])
    .withMessage('Invalid urgency filter'),
  query('page').optional().isInt({ min: 1 }).withMessage('Invalid page').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Invalid limit').toInt(),
  handleValidationErrors,
];

// ============================================================================
// Verification & Vet Bill Upload Validators
// ============================================================================

const validateBillUpload = [
  body('billedAmount')
    .isFloat({ min: 0 })
    .withMessage('Billed amount must be a valid non-negative number')
    .toFloat(),
  nonEmptyTrimmed('clinicName', 'Clinic name'),
  nonEmptyTrimmed('clinicPhone', 'Clinic phone'),
  body('invoiceNumber')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Invoice number cannot exceed 100 characters'),
  handleValidationErrors,
];

const validateVerificationReview = [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('adminNotes')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Admin notes cannot exceed 2000 characters'),
  body('adminNotes').custom((value, { req }) => {
    if (req.body.status === 'rejected' && (!value || !String(value).trim())) {
      throw new Error('Admin notes are required when rejecting a verification');
    }
    return true;
  }),
  handleValidationErrors,
];

// ============================================================================
// Donation Validators
// ============================================================================

const validateDonationIntent = [
  body('campaignId').isMongoId().withMessage('Valid campaign ID is required'),
  body('amount').isFloat({ min: 1 }).withMessage('Donation amount must be at least $1').toFloat(),
  body('donorName')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Donor name cannot exceed 100 characters'),
  body('donorEmail')
    .optional({ values: 'falsy' })
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid donor email is required'),
  body('message')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 280 })
    .withMessage('Message cannot exceed 280 characters'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean')
    .toBoolean(),
  handleValidationErrors,
];

export {
  validateMongoId,
  validateLogin,
  validateRegistration,
  validateForgotPassword,
  validateResetPassword,
  validateCampaignPayload,
  validateCampaignQuery,
  validateBillUpload,
  validateVerificationReview,
  validateDonationIntent,
};
