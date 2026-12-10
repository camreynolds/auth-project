import express from "express";
import { 
  signup,
  verifyEmail,
  resendVerificationEmail,
  login,
  logout,
  forgotPassword,
  resetPassword
} from "../controllers/auth.controllers.js";

import {
  authLimiter,
  signupLimiter,
  loginLimiter,
  verifyEmailLimiter,
  forgotPasswordLimiter
} from "../middleware/rateLimiter.js";

const router = express.Router();

// Valida los datos de registro, aplica límites de tasa de registro y crea una nueva cuenta.
router.post("/signup",signupLimiter,signup);
// Valida los datos de inicio de sesión, aplica límites de velocidad de inicio de sesión y autentica al usuario.
router.post("/login",loginLimiter,login);
// Requiere un token válido, limita las solicitudes y cierra la sesión del usuario autenticado.
router.post("/logout",authLimiter,logout);
// Valida la solicitud de verificación de correo electrónico y confirma la dirección de correo electrónico del usuario.
router.post("/verify-email",verifyEmailLimiter,verifyEmail);
// Valida y limita la frecuencia de una solicitud para enviar otro correo electrónico de verificación.
router.post("/resend-verification",forgotPasswordLimiter,resendVerificationEmail);
// Valida y limita la frecuencia de las solicitudes para iniciar el proceso de recuperación de contraseña.
router.post("/forgot-password",forgotPasswordLimiter,forgotPassword);
// Valida una nueva contraseña y utiliza el token de URL para completar el restablecimiento de la contraseña.
router.post("/reset-password/:token",authLimiter,resetPassword);

export default router;