import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lessonRouter from "./lesson";
import authRouter from "./auth";
import libraryRouter from "./library";
import searchRouter from "./search";
import lessonLogsRouter from "./lesson-logs";
import communityRouter from "./community";
import mcqRouter from "./mcq";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use(lessonRouter);
router.use(libraryRouter);
router.use(searchRouter);
router.use(lessonLogsRouter);
router.use(communityRouter);
router.use(mcqRouter);

export default router;
