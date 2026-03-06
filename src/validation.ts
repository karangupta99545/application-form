import { z } from "zod";

export const ApplicationSchema = z.object({
  name: z.string().trim().min(2, "Full Name is required"),
  email: z.string().trim().email("Invalid email"),
  phone: z.string().trim().regex(/^\d{10,15}$/, "Phone must be 10–15 digits"),
  father_name: z.string().trim().min(2, "Father's Name is required"),
  mother_name: z.string().trim().min(2, "Mother's Name is required"),
  dob: z.string().min(1, "Date of Birth is required"),
  gender: z.enum(["Male", "Female", "Other"], { message: "Gender is required" }),
  address: z.string().trim().min(5, "Address is required"),
  course: z.string().trim().min(2, "Course/Department is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
});

export type ApplicationFormValues = z.infer<typeof ApplicationSchema>;