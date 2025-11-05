import express, { Router } from "express";
import auth from "../../middlewares/authorizations/auth.js";
import {
  validateCreateUserFcmToken,
  validateDeleteUserFcmToken,
} from "../../middlewares/validations/validators/userFcmToken/userFcmTokenValidations.js";
import UserFcmTokenController from "../../controllers/userFcmToken/UserFcmTokenController.js";

const router: Router = express.Router();

//  GET
router.get("/", auth, UserFcmTokenController.getUserFcmToken);

//  POST

router.post(
  "/",
  auth,
  validateCreateUserFcmToken,
  UserFcmTokenController.newUserFcmToken
);

//  DELETE
router.delete(
  "/",
  auth,
  validateDeleteUserFcmToken,
  UserFcmTokenController.deleteUserFcmToken
);

export default router;
