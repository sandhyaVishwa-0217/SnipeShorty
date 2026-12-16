import { z} from "zod"

export const urlShortenerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters long")
    .max(50, "Title cannot exceed 50 characters"),

    originalUrl: z
    .string()
    .trim()
    .url({ message: "Invalid URL format. Please provide a valid URL." }),

    shortcode: z
    .string()
    .min(3, { message: "Custom shortcode must be at least 3 characters long." })
    .max(10, { message: "Custom shortcode cannot exceed 20 characters." })
    .regex(/^[a-zA-Z0-9-_]+$/, { message: "Shortcode can only contain letters, numbers, hyphens(-), and underscores(_)." })
    .optional(),


    isProtected:z
    .boolean()
    .optional(),

    password:z
    .string()
    .trim()
    .min(8,{message:"Password must be at least 8 characters long."})
    .max(20,{message:"Password cannot exceed 10 characters."})
    .optional()
})

export const updateUrlSchema = z.object({

    title: z.string()
        .min(5, "title cannot be empty")
        .max(50, "Title cannot be more than 50 character")
        .trim()
        .optional(), 
        
    originalUrl: z.string()
        .trim()
        .url("url must be valid")
        .optional(),

    isProtected:z.boolean(),

    password:z.string()
    .trim()
    .min(8, "Password must be at least 8 characters long.")
    .max(20, "Password cannot exceed 10 characters.")
    .optional(),

    newpassword:z.string()
    .trim()
    .min(8, "Password must be at least 8 characters long.")
    .max(20, "Password cannot exceed 10 characters.")
    .optional(),
});


export const verifyPasswordSchema = z.object({
    shortcode: z
        .string()
        .trim()
        .min(3, "Shortcode must be at least 3 characters long.")
        .max(20, "Shortcode cannot exceed 20 characters."),

    password: z
        .string()
        .trim()
        .min(8, "Password must be at least 8 characters long.")
        .max(20, "Password cannot exceed 10 characters.")
});