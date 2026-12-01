import {Router} from "express";
import {listReports,createReport} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,adminOnly,listReports);r.post("/",protect,createReport);
export default r;
