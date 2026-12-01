import {Router} from "express";
import {getWishlist,toggleWishlist} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,getWishlist);r.post("/",protect,toggleWishlist);
export default r;
