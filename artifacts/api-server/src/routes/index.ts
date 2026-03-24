import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lessonRouter from "./lesson";

const router: IRouter = Router();

router.use(healthRouter);
router.use(lessonRouter);

export default router;
