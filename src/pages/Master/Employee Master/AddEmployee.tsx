import { useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft } from "lucide-react";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

// Import modular tab components
import GeneralTab from "./tabs/GeneralTab";
import PaySlipTab, { type PaySlipTabHandle } from "./tabs/PaySlipTab";
import NomineesTab from "./tabs/NomineesTab";
import LoanDetailTab from "./tabs/LoanDetailTab";
import PFDetailsTab from "./tabs/PFDetailsTab";
import PhotoScanTab from "./tabs/PhotoScanTab";
import { useLayoutWidth } from "@/layout/Layout";
import { useAlert } from "@/context/AlertContext";
import {
    type Employee,
    findEmployeeById,
    upsertStoredEmployee,
} from "./employeeStore";

export default function AddEmployee() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();
    const [activeTab, setActiveTab] = useState("general");
    const paySlipRef = useRef<PaySlipTabHandle>(null);

    const routeState = (location.state as { employee?: Employee; mode?: "view" | "edit" } | null) || null;
    const isViewMode = location.pathname.startsWith("/employee/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (location.pathname.startsWith("/employee/edit") || routeState?.mode === "edit");

    const sourceEmployee = routeState?.employee ?? (id ? findEmployeeById(id) : undefined);

    const [draftEmployee, setDraftEmployee] = useState<Employee>(() => {
        if (sourceEmployee) return sourceEmployee;
        return {
            id: id || `emp-${Date.now()}`,
            code: `EMP${Math.floor(250 + Math.random() * 700)}`,
            name: "",
            email: "",
            mobile: "",
            designation: "Software Engineer",
            department: "Engineering",
            location: "Noida",
            doj: "01-01-2026",
            status: "Active",
            reportingManager: "John Doe",
            gender: "Male",
            bloodGroup: "O+",
            employeeType: "Full Time",
            workStatus: "Active",
        };
    });

    const width = useLayoutWidth();

    const breakpoints = {
        md: 768,
    };

    const isMd = width >= breakpoints.md;

    const pageTitle = isViewMode
        ? "View Employee"
        : isEditMode
            ? "Edit Employee"
            : "Add Employee";

    const handleEmployeeDraftChange = (updates: Partial<Employee>) => {
        setDraftEmployee((prev) => ({ ...prev, ...updates }));
    };

    const tabsConfig = [
        {
            id: "general",
            label: "General",
            component: (
                <GeneralTab
                    key={sourceEmployee?.id || "new"}
                    employee={sourceEmployee}
                    readOnly={isViewMode}
                    onEmployeeDraftChange={handleEmployeeDraftChange}
                />
            ),
        },
        { id: "payslip", label: "Pay Slip", component: <PaySlipTab ref={paySlipRef} readOnly={isViewMode} /> },
        { id: "nominees", label: "Nominees", component: <NomineesTab readOnly={isViewMode} isAddMode={!isViewMode && !isEditMode} /> },
        { id: "loandetail", label: "Loan Detail", component: <LoanDetailTab readOnly={isViewMode} isAddMode={!isViewMode && !isEditMode} /> },
        { id: "pfdetails", label: "PF Details", component: <PFDetailsTab readOnly={isViewMode} /> },
        { id: "photoscan", label: "Photo Scan", component: <PhotoScanTab readOnly={isViewMode} /> },
    ];

    const handleSave = () => {
        if (isViewMode) return;
        paySlipRef.current?.saveRecords();
        upsertStoredEmployee({
            ...draftEmployee,
            name: draftEmployee.name || "New Employee",
        });
        showAlert({
            title: isEditMode ? "Updated" : "Saved",
            description: isEditMode
                ? "Employee details updated successfully."
                : "Employee details saved successfully.",
            variant: "success",
        });
        navigate("/employee/master");
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center flex-wrap gap-4">
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate("/employee/master")}
                >
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
                    <div className="flex flex-col">
                        <h1 className="text-xl font-bold text-[#202C4B] dark:text-white leading-tight">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                <div className="flex flex-1 justify-end gap-2">
                    {isViewMode ? (
                        <Button
                            variant="outline"
                            className="flex items-center gap-2"
                            onClick={() => navigate("/employee/master")}
                        >
                            Back
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                className="flex items-center gap-2"
                                onClick={() => navigate("/employee/master")}
                            >
                                Cancel
                            </Button>
                            <Button className="text-white rounded-sm" onClick={handleSave}>
                                {isEditMode ? "Update" : "Save"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col gap-4">
                <TabsList className="w-full bg-transparent p-0 border-none shadow-none rounded-none flex items-center">
                    <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
                        <div className="flex items-center gap-2 border-b border-border w-full">
                            <CarouselPrevious className={`static translate-y-0 h-8 w-8 ${isMd ? "hidden" : "flex"}`} variant="ghost" />

                            <CarouselContent className="flex-1 -ml-2">
                                {tabsConfig.map((tab) => (
                                    <CarouselItem key={tab.id} className="pl-2 basis-auto flex-none">
                                        <TabsTrigger
                                            value={tab.id}
                                            className="px-5 py-2 text-xs font-bold rounded-t-lg rounded-b-none bg-gray-50 border border-gray-100 data-[state=active]:bg-theme data-[state=active]:text-white text-gray-600 dark:bg-zinc-900 dark:border-zinc-800/80 dark:text-zinc-400 dark:data-[state=active]:bg-theme dark:data-[state=active]:text-white dark:data-[state=active]:border-theme transition-all shadow-none cursor-pointer flex-none hover:dark:bg-background hover:bg-gray-200 border-b-0"
                                        >
                                            {tab.label}
                                        </TabsTrigger>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>

                            <CarouselNext className={`static translate-y-0 h-8 w-8 ${isMd ? "hidden" : "flex"}`} variant="ghost" />
                        </div>
                    </Carousel>
                </TabsList>

                {/* Tab Content Areas */}
                {tabsConfig.map((tab) => (
                    <TabsContent
                        key={tab.id}
                        value={tab.id}
                        forceMount={tab.id === "payslip" ? true : undefined}
                        className="mt-0 focus-visible:outline-none focus-visible:ring-0 data-[state=inactive]:hidden"
                    >
                        {tab.component}
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    );
}
