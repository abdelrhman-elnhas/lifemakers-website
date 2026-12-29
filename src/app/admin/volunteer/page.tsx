"use client";

import { AdminTable, Column } from "@/components/admin/AdminTable";
import AdminModal from "@/components/admin/AdminModal";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useVolunteers } from "@/hooks/useVolunteers";
import { Volunteer } from "@/schemas/volunteer-schema";
import { useState } from "react";
import { LuCheck, LuCopy, LuEye } from "react-icons/lu";


export default function VolunteersAdminPage() {

    // ##### States #####
    const [isShowModalOpen, setIsShowModalOpen] = useState(false);
    const [selectedVolunteer, setSelectedVolunteer] =
        useState<Volunteer | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // ###### Handlers #####
    const handleShow = (item: Volunteer) => {
        setSelectedVolunteer(item);
        setIsShowModalOpen(true);
        console.log(item);
    }

    const handleCopy = async (item: Volunteer) => {
        const lines = [
            `الاسم: ${item.name || "-"}`,
            `السن: ${item.age ?? "-"}`,
            `الرقم القومي: ${item.national_id || "-"}`,
            `رقم التليفون: ${item.phone_number || "-"}`,
            `البريد الإلكتروني: ${item.gmail || "-"}`,
            `العنوان: ${item.address || "-"}`,
            `الجامعة: ${item.university || "-"}`,
            `الكلية: ${item.faculty || "-"}`,
            `السنة الدراسية: ${item.year_of_study || "-"}`,
            `المهنة: ${item.job || "-"}`,
            `المهارات: ${item.skills || "-"}`,
            `الفريق المفضل: ${item.preferable_team || "-"}`,
            `فيسبوك: ${item.facebook_url || "-"}`,
            `لينكدإن: ${item.linkedin_url || "-"}`,
            `تاريخ التقديم: ${item.created_at ? item.created_at.split(/[ T]/)[0] : "-"}`,
        ];

        await navigator.clipboard.writeText(lines.join("\n"));
        const key = item.id ?? item.phone_number;
        setCopiedId(key);
        setTimeout(() => {
            setCopiedId((prev) => (prev === key ? null : prev));
        }, 2000);
    };

    // ###### Query Hooks ######
    const { data: volunteers } = useVolunteers();



    const columns: Column<Volunteer>[] = [
        { header: "الاسم", accessorKey: "name", className: "font-bold text-primary" },
        { header: "رقم التليفون", accessorKey: "phone_number", className: "font-bold text-primary" },
        { header: "السن", accessorKey: "age", className: "font-bold text-primary" },
        { header: "الكلية", accessorKey: "faculty", className: "font-bold text-primary" },
        { header: "المهنة", accessorKey: "job", className: "font-bold text-primary" },
        {
            header: "تاريخ التقديم",
            cell: (item) => {
                if (!item.created_at) return "-";
                const datePart = item.created_at.split(/[ T]/)[0];
                return <span dir="ltr" className="inline-block">{datePart}</span>;
            },
            className: "font-bold text-primary"
        },
        {
            header: "إجراءات", cell: (item) => {
                const isCopied = copiedId === (item.id ?? item.phone_number);
                return (
                    <TooltipProvider>
                        <div className="flex gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" onClick={() => handleShow(item)}>
                                        <LuEye className="w-4 h-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>عرض التفاصيل</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" onClick={() => handleCopy(item)}>
                                        {isCopied ? (
                                            <LuCheck className="w-4 h-4 text-green-600" />
                                        ) : (
                                            <LuCopy className="w-4 h-4" />
                                        )}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent
                                    className={isCopied ? "bg-emerald-600/95 text-white border-emerald-400/20 [&>span>svg]:fill-emerald-600/95" : undefined}
                                >
                                    {isCopied ? "تم النسخ!" : "نسخ البيانات"}
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            }, className: "font-bold text-primary"
        },
    ];

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto w-full" dir="rtl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">إدارة المتقدمين للتطوع</h1>
                    {/* <p className="text-slate-500">أضف، عدل، أو احذف الإنجازات التي تظهر في الموقع.</p> */}
                </div>
            </div>

            {/* ###### Achievements Table ###### */}
            <AdminTable
                data={volunteers || []}
                columns={columns}
                keyExtractor={(item) => item.id}
            />

            {/* ###### Show Modal ###### */}
            <AdminModal
                isOpen={isShowModalOpen}
                onClose={() => setIsShowModalOpen(false)}
                title="تفاصيل المتطوع"
            >
                <div className="space-y-8 pb-2">

                    {/* Section: Personal Info */}
                    <div>
                        <h4 className="text-lg font-bold text-[#11395f] mb-4 border-b border-slate-100 pb-2">البيانات الشخصية</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">الاسم</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.name}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">السن</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.age} سنة</p>
                            </div>
                            <div className="space-y-1 md:col-span-2">
                                <span className="text-sm text-slate-500 font-medium">الرقم القومي</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.national_id}</p>
                            </div>
                        </div>
                    </div>

                    {/* Section: Contact Info */}
                    <div>
                        <h4 className="text-lg font-bold text-[#11395f] mb-4 border-b border-slate-100 pb-2">بيانات التواصل</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">رقم التليفون</span>
                                <p className="font-semibold text-slate-800" dir="ltr" style={{ textAlign: 'right' }}>{selectedVolunteer?.phone_number}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">البريد الإلكتروني</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.gmail}</p>
                            </div>
                            <div className="space-y-1 md:col-span-2">
                                <span className="text-sm text-slate-500 font-medium">العنوان</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.address}</p>
                            </div>
                        </div>
                    </div>

                    {/* Section: Academic/Professional */}
                    <div>
                        <h4 className="text-lg font-bold text-[#11395f] mb-4 border-b border-slate-100 pb-2">البيانات الأكاديمية والمهنية</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">الجامعة</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.university}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">الكلية</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.faculty}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">السنة الدراسية</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.year_of_study}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">المهنة</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.job}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">المهارا ت</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.skills}</p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-sm text-slate-500 font-medium">الفريق الذي يفضل التطوع فيه</span>
                                <p className="font-semibold text-slate-800">{selectedVolunteer?.preferable_team}</p>
                            </div>
                        </div>
                    </div>

                    {/* Social Links */}
                    {(selectedVolunteer?.facebook_url || selectedVolunteer?.linkedin_url) && (
                        <div>
                            <h4 className="text-lg font-bold text-[#11395f] mb-4 border-b border-slate-100 pb-2">حسابات التواصل الاجتماعي</h4>
                            <div className="flex gap-4">
                                {selectedVolunteer?.facebook_url && (
                                    <a href={selectedVolunteer.facebook_url} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-secondary/10 text-[#11395f] hover:bg-secondary/20 rounded-xl font-bold text-center transition-colors">
                                        حساب فيسبوك
                                    </a>
                                )}
                                {selectedVolunteer?.linkedin_url && (
                                    <a href={selectedVolunteer.linkedin_url} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-secondary/10 text-[#11395f] hover:bg-secondary/20 rounded-xl font-bold text-center transition-colors">
                                        حساب لينكدإن
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </AdminModal>


        </div>
    );
}
