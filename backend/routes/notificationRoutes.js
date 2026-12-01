import {Router} from "express";
import {notifications,markNotification} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,notifications);r.patch("/:id/read",protect,markNotification);
export default r;
