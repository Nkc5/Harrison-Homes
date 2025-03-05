import { Router } from "express";
import multer from "multer";
import {
  createTestimonial,
  getAllTestimonial,
  getTestimonialByID,
  deleteTestimonial,
  updateTestimonial,
} from "../controller/testimonial_controller.js";
import checkAuth from "../middleware/authentication.js";

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/testimonial",
  checkAuth,
  upload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "property_image", maxCount: 20 },
  ]),
  createTestimonial
);
router.get("/testimonials", checkAuth, getAllTestimonial);
router.get("/testimonial/:id", checkAuth, getTestimonialByID);
router.patch(
  "/testimonial/:id",
  checkAuth,
  upload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "property_image", maxCount: 20 },
  ]),
  updateTestimonial
);
router.delete("/testimonial/:id", checkAuth, deleteTestimonial);

export default router;
