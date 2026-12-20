import express from "express";
import { 
  signup,
  verifyEmail,
  resendVerificationEmail,
  login,
  logout,
  forgotPassword,
  resetPassword,
  checkAuth
} from "../controllers/auth.controllers.js";

// Se han añadido limitadores de velocidad por ruta para proteger contra ataques de fuerza bruta y abusos.
import {
  authLimiter,
  signupLimiter,
  loginLimiter,
  verifyEmailLimiter,
  forgotPasswordLimiter
} from "../middleware/rateLimiter.js";

// Se agregó validación de entrada para controlar el formato del correo electrónico, la longitud de la contraseña, etc.
import {
  handleValidationErrors,
  signupValidation,
  loginValidation,
  verifyEmailValidation,
  resendVerificationValidation,
  forgotPasswordValidation,
  resetPasswordValidation
} from "../middleware/validations.js"

import { verifyToken } from "../middleware/verifyToken.js";


const router = express.Router();

router.get("/check-auth",verifyToken,checkAuth);
// Valida los datos de registro, aplica límites de tasa de registro y crea una nueva cuenta.
router.post("/signup",signupLimiter,signupValidation,handleValidationErrors,signup);
// Valida los datos de inicio de sesión, aplica límites de velocidad de inicio de sesión y autentica al usuario.
router.post("/login",loginLimiter,loginValidation,handleValidationErrors,login);
// Requiere un token válido, limita las solicitudes y cierra la sesión del usuario autenticado.
router.post("/logout",authLimiter,logout);
// Valida la solicitud de verificación de correo electrónico y confirma la dirección de correo electrónico del usuario.
router.post("/verify-email",verifyEmailLimiter,verifyEmailValidation,handleValidationErrors,verifyEmail);
// Valida y limita la frecuencia de una solicitud para enviar otro correo electrónico de verificación.
router.post("/resend-verification",forgotPasswordLimiter,resendVerificationValidation,handleValidationErrors,resendVerificationEmail);
// Valida y limita la frecuencia de las solicitudes para iniciar el proceso de recuperación de contraseña.
router.post("/forgot-password",forgotPasswordLimiter,forgotPasswordValidation,handleValidationErrors,forgotPassword);
// Valida una nueva contraseña y utiliza el token de URL para completar el restablecimiento de la contraseña.
router.post("/reset-password/:token",authLimiter,resetPasswordValidation,handleValidationErrors,resetPassword);

export default router;