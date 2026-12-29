import type { VolunteerFormValues } from "@/schemas/volunteer-schema";

const FALLBACK = "تعذر إرسال الطلب. حاول مرة أخرى";

export class VolunteerApiError extends Error {
    constructor(message: string, public fields?: Record<string, string>) {
        super(message);
    }
}

export async function sendVolunteer(data: VolunteerFormValues) {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_VOLUNTEER_API_URL}/website-volunteer`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        }
    ).catch(() => {
        throw new VolunteerApiError(FALLBACK);
    });

    const body = await res.json().catch(() => null);
    if (!res.ok) throw new VolunteerApiError(body?.error ?? FALLBACK, body?.fields);
}