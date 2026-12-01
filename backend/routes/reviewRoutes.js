import {Router} from "express";
import {productReviews,createReview} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/:productId",productReviews);r.post("/",protect,createReview);
export default r;
