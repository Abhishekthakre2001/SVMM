import { body, header, query } from 'express-validator';

export const createDonationOrderValidator = [
  header('idempotency-key').optional()
    .matches(/^[A-Za-z0-9._:-]{16,128}$/)
    .withMessage('Idempotency key must be 16 to 128 safe characters'),
  body('name').isString().trim().isLength({ min: 2, max: 120 })
    .withMessage('Donor name must be between 2 and 120 characters'),
  body('email').isString().trim().isEmail().normalizeEmail().isLength({ max: 254 })
    .withMessage('A valid email address is required'),
  body('mobile').isString().trim().matches(/^[6-9]\d{9}$/)
    .withMessage('Mobile number must be a valid 10-digit Indian number'),
  body('pan').isString().trim().toUpperCase().matches(/^[A-Z]{5}\d{4}[A-Z]$/)
    .withMessage('PAN must be a valid 10-character Indian PAN'),
  body('dateOfBirth').isISO8601({ strict: true, strictSeparator: true })
    .withMessage('A valid date of birth is required'),
  body('stateId').isInt({ min: 1 }).withMessage('A valid state is required'),
  body('districtId').isInt({ min: 1 }).withMessage('A valid district is required'),
  body('street').isString().trim().isLength({ min: 2, max: 255 })
    .withMessage('Street address must be between 2 and 255 characters'),
  body('pinCode').isString().trim().matches(/^[1-9]\d{5}$/)
    .withMessage('PIN code must be a valid 6-digit Indian PIN code'),
  body('purpose').isString().trim().isLength({ min: 3, max: 250 })
    .withMessage('Donation purpose must be between 3 and 250 characters'),
  body('amount')
    .isFloat({ min: 1, max: 10000000, decimal_digits: '0,2' })
    .withMessage('Amount must be between ₹1 and ₹1,00,00,000'),
];

export const listDonationDistrictsValidator = [
  query('stateId').isInt({ min: 1 }).withMessage('A valid state ID is required'),
];

export const verifyDonationPaymentValidator = [
  body('donationId').isString().matches(/^[1-9]\d{0,19}$/)
    .withMessage('Donation ID is invalid'),
  body('razorpay_order_id').isString().isLength({ min: 1, max: 64 })
    .withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id').isString().isLength({ min: 1, max: 64 })
    .withMessage('Razorpay payment ID is required'),
  body('razorpay_signature').isString().matches(/^[a-fA-F0-9]{64}$/)
    .withMessage('Razorpay payment signature is invalid'),
];

export const listDonationsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 })
    .withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
  query('status').optional().isIn(['pending', 'paid'])
    .withMessage('Status must be pending or paid'),
];
