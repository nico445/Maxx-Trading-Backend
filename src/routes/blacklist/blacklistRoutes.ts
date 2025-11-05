import express, { Router } from "express";
import auth from "../../middlewares/authorizations/auth.js";
import UserController from "../../controllers/user/UserController.js";
import { validateDeactivateUser } from "../../middlewares/validations/validators/user/userValidators.js";

const router: Router = express.Router();

router.get(
  "/deativateUser",
  auth,
  validateDeactivateUser,
  UserController.deactivateUser
);

export default router;
