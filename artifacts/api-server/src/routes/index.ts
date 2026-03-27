import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lessonRouter from "./lesson";
import authRouter from "./auth";
import libraryRouter from "./library";
import searchRouter from "./search";
import lessonLogsRouter from "./lesson-logs";
import communityRouter from "./community";
import mcqRouter from "./mcq";
import voiceMissionsRouter from "./voice-missions";
import marketingRouter from "./marketing";
import teachingTipsRouter from "./teaching-tips";
import payfastRouter from "./payfast";
import exportRouter from "./export";
import shareRouter from "./share";
import reviewsRouter from "./reviews";
import funFactsRouter from "./fun-facts";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use(lessonRouter);
router.use(libraryRouter);
router.use(shareRouter);
router.use(searchRouter);
router.use(lessonLogsRouter);
router.use(communityRouter);
router.use(mcqRouter);
router.use(voiceMissionsRouter);
router.use(marketingRouter);
router.use(teachingTipsRouter);
router.use(payfastRouter);
router.use(exportRouter);
router.use(reviewsRouter);
router.use(funFactsRouter);

export default router;
