import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lessonRouter from "./lesson";
import authRouter from "./auth";
import libraryRouter from "./library";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use(lessonRouter);
router.use(libraryRouter);

export default router;
