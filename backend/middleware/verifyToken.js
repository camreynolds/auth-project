import jwt from "jsonwebtoken";
import {User} from "../models/user.model.js";

export const verifyToken = async (req,res,next) => {
  const token = req.cookies.token;

  if(!token){
    return res.status(400).json({success: false, message: "Unauthorized - no token provided."});
  };

  let decoded;

  // jwt.verify lanza una excepción en tokens no válidos/caducados, por lo que no hay ningún resultado falso 
  // para comprobar aquí (la antigua protección `if(!decode)` era código muerto).
  try{
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  }catch(error){
    // Un token no válido/caducado es un problema del cliente (401), no un error del servidor 
    // (500) — anteriormente esto devolvía 500, lo que confundía a los clientes y a los monitores.
    console.error("Error in verifyToken.",error);
    return res.status(401).json({success: false, message: "Unauthorized - expired or invalid token."});
  };

  try{
    const user = await User.findById(decoded.userId).select("isVerified tokenVersion");
    if(!user || !user.isVerified || decoded.tokenVersion !== user.tokenVersion){
      return res.status(401).json({success: false, message:"Unauthorized - session is no longer valid."});
    }

    req.userId = user._id.toString();
    return next();
  }catch(error){
    console.error("Error checking authenticated user.", error);
    return res.status(500).json({success: false, message:"Unable to verify session."});
  };
};