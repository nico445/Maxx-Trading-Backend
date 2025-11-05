import express, { Router } from "express";
import AdsController from "../../controllers/ads/AdsController.js";
import { uploadSingleImage } from "../../coudinary/cloudinary.js";
import {
  validateAddMetricsAd,
  validateCreateAd,
  validateIdAd,
  validateUpdateAd,
} from "../../middlewares/validations/validators/ads/adsValidations.js";
import auth from "../../middlewares/authorizations/auth.js";
import AuthRoleMiddleware from "../../middlewares/authorizations/authRole.js";
import { User, UserRole } from "../../models/user/User.js";

const router: Router = express.Router();

router.get(
  "/seeder",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  AdsController.getSeeder
);

router.get("/", auth, AdsController.getAds);

router.get("/active", auth, AdsController.getActiveAds);

router.get(
  "/ad/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateIdAd,
  AdsController.getAdById
);

router.get(
  "/ad-click/:id",
  auth,
  validateAddMetricsAd,
  AdsController.addClickToAd
);

router.get(
  "/ad-metrics/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateIdAd,
  AdsController.getAdMetricsById
);

router.get(
  "/ad-view/:id",
  auth,
  validateAddMetricsAd,
  AdsController.addViewToAd
);

router.post(
  "/",
  uploadSingleImage,
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateCreateAd,
  AdsController.createAd
);

router.patch(
  "/ad/:id",
  uploadSingleImage,
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateUpdateAd,
  AdsController.updateAd
);

router.delete(
  "/ad/:id/",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateIdAd,
  AdsController.deleteAd
);

export default router;
