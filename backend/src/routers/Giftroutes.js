import express from 'express'
import { convertGiftPoints, getPendingGift, sendGift, updateGiftStatus } from '../controller/GiftController.js';
import { authmiddleware } from '../middlewares/authmiddleware.js';

const giftRouter = express.Router()
giftRouter.use(authmiddleware)
giftRouter.route("/send").post(sendGift)
giftRouter.route("/pending").get(getPendingGift)
giftRouter.route("/:giftId/:setStatus").patch(updateGiftStatus)
giftRouter.route("/convert").post(convertGiftPoints);
export default giftRouter;