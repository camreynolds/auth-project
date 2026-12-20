import { body, param, validationResult } from "express-validator";

export const handleValidationErrors = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: result.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }
  next();
};

export const passwordValidation = [
  body("password")
    .isString().withMessage("Password must be text.")
    .bail()
    .trim()
    .notEmpty().withMessage("Password is required.")
    .bail()
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
    .bail()
    .custom((password) => Buffer.byteLength(password, "utf-8") <= 72)
    .withMessage("Password must be 72 UTF-8 bytes or fewer."),
];

const loginPasswordValidation = [
  body("password")
    .isString().withMessage("Password must be text.")
    .bail()
    .trim()
    .notEmpty().withMessage("Password is required."),
];

const emailValidation = (field) => body(field)
  .isString().withMessage("Email must be text.")
  .bail()
  .trim()
  .notEmpty().withMessage("Email is required.")
  .bail()
  .isLength({ max: 254 }).withMessage("Email must be 254 characters or fewer.")
  .bail()
  .isEmail().withMessage("Please provide a valid email.")
  .bail()
  .toLowerCase()
  .normalizeEmail();

export const signupValidation = [
  body("name")
    .isString().withMessage("Name must be text.")
    .bail()
    .trim()
    .notEmpty().withMessage("Name is required.")
    .bail()
    .isLength({ max: 100 }).withMessage("Name must be 100 characters or fewer."),
  emailValidation("email"),
  ...passwordValidation,
];

export const loginValidation = [
  emailValidation("email"),
  ...loginPasswordValidation,
];

export const verifyEmailValidation = [
  emailValidation("email"),
  body("code")
    .isString().withMessage("Verification code must be text.")
    .bail()
    .trim()
    .matches(/^\d{6}$/).withMessage("Verification code must be a 6-digit number."),
];

export const forgotPasswordValidation = [
  emailValidation("email"),
];

export const resendVerificationValidation = [
  emailValidation("email"),
];

export const resetPasswordValidation = [
  param("token")
    .trim()
    .notEmpty().withMessage("Reset token is required.")
    .bail()
    .matches(/^[a-f\d]{40}$/i).withMessage("Reset token must be a 40-character hexadecimal value."),
  ...passwordValidation,
];