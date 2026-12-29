import { z } from "zod";

export const volunteerSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(5, "الاسم يجب أن يكون 5 حروف على الأقل"),
    national_id: z
        .string()
        .regex(/^[23]\d{13}$/, "الرقم القومي يجب أن يكون 14 رقم")
        .refine((id) => {
            const year = (id[0] === "2" ? 1900 : 2000) + Number(id.slice(1, 3));
            const month = Number(id.slice(3, 5));
            const day = Number(id.slice(5, 7));
            const date = new Date(year, month - 1, day);
            return (
                date.getMonth() === month - 1 &&
                date.getDate() === day &&
                year <= new Date().getFullYear() - 10
            );
        }, "الرقم القومي غير صحيح"),

    facebook_url: z
        .string()
        .regex(/^https:\/\/(www\.)?facebook\.com\/.+$/, "رابط فيسبوك غير صحيح"),
    age: z.coerce
        .number({ error: "السن مطلوب" })
        .min(10, "السن غير صحيح")
        .max(99, "السن غير صحيح"),
    address: z.string().min(5, "العنوان مطلوب"),
    phone_number: z
        .string()
        .regex(/^01[0125]\d{8}$/, "رقم الهاتف غير صحيح"),
    gmail: z.string().email("بريد إلكتروني غير صحيح"),
    linkedin_url: z
        .string()
        .regex(/^https?:\/\/(www\.)?linkedin\.com\/in\/.+$/)
        .optional()
        .or(z.literal("")),
    university: z.string().min(2, "الجامعة مطلوبة"),
    faculty: z.string().min(2, "الكلية مطلوبة"),
    year_of_study: z.string().min(1, "اختر السنة الدراسية"),
    job: z.string().optional(),
    skills: z.string().optional(),
    preferable_team: z.string().optional(),
});

export type VolunteerFormValues = z.output<typeof volunteerSchema>;
export type VolunteerFormInput = z.input<typeof volunteerSchema>;
export type Volunteer = VolunteerFormValues & { created_at: string };

