import { Router } from "express";
import * as controller from "./tasks.controller.js";

const router = Router();

router.get("/", controller.list);
router.post("/", controller.create);
router.post("/:id/comments", controller.addComment);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;
