import {Router} from "express";
import {categories,createCategory,updateCategory,deleteCategory} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();r.get("/",categories);r.post("/",protect,adminOnly,createCategory);r.put("/:id",protect,adminOnly,updateCategory);r.delete("/:id",protect,adminOnly,deleteCategory);export default r;
