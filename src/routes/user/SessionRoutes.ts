import express, { Router } from "express";
import SessionController from "../../controllers/session/SessionController.js";
import { validateSignIn } from "../../middlewares/validations/validators/user/sessionValidators.js";

const router: Router = express.Router();

router.post("/signIn", validateSignIn, SessionController.signIn);

export default router;
