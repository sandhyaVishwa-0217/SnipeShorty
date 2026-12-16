import { z } from "zod";

export const sendGiftSchema = z.object({
  receiverUsername: z.string().min(1, "username required"),
  giftPoints: z.number().positive("points must be greater than 0"),
});
