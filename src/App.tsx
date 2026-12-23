import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useTheme } from "./providers/ThemeProvider";
import { useEffect } from "react";
import Auth from "./pages/Auth/auth";
import Layout from "./layout/Layout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Probation from "./pages/Probation Management/Probation";
import NoticePeriod from "./pages/Notice Period/NoticePeriod";
import LetterManagementDashboard from "./pages/Letter Management/LetterManagementDashboard";
import LetterGenerator from "./pages/Letter Management/LetterGenerator";
import LetterManagement from "./pages/Letter Management";
import LetterPreview from "./pages/Letter Management/LetterPreview";
import AddSignature from "./pages/Signature Master/AddSignature";
import SignatureList from "./pages/Signature Master/SignatureList";
import { Toaster } from "sonner";
import MasterDashboard from "./pages/Master/MasterDashboard";
import EmployeeMaster from "./pages/Master/Employee Master/EmployeeMaster";
import AddEmployee from "./pages/Master/Employee Master/AddEmployee";
import AllScreens from "./pages/All Screens Overview/AllScreens";
import GradeDesignationMaster from "./pages/Master/Grade&Designation Master/gradeDesignationMaster";
import GradeDesignationSlabList from "./pages/Master/GradeDesignationSlabSalary/GradeDesignationSlabList";
import GradeDesignationSlabSalary from "./pages/Master/GradeDesignationSlabSalary/gradeDesignationSlabSalary";
import SalaryHeadMaster from "./pages/Master/SalaryHeadMaster/SalaryHeadMaster";
import SalaryHead from "./pages/Master/SalaryHeadMaster/SalaryHead";
import ConfigList from "./pages/Master/PTAX Master/ConfigList";
import ConfigForm from "./pages/Master/PTAX Master/ConfigForm";
import PFConfigList from "./pages/Master/PF Master/PFConfigList";
import PFConfigForm from "./pages/Master/PF Master/PFConfigForm";
import DAConfigList from "./pages/Master/DA Master/DAConfigList";
import DAConfigForm from "./pages/Master/DA Master/DAConfigForm";
import HeadManagementList from "./pages/Master/Head Management/HeadManagementList";
import HeadLimitForm from "./pages/Master/Head Management/HeadLimitForm";

function ThemeController() {
  const location = useLocation()
  const { setTheme } = useTheme()

  useEffect(() => {
    const lightRoutes = ["/login", "/otp", "/forgot-password"]
    const root = window.document.documentElement

    if (lightRoutes.includes(location.pathname)) {
      root.classList.remove("dark")
      root.classList.add("light")
    } else {
      const savedTheme = localStorage.getItem("vite-ui-theme") || "light"
      setTheme(savedTheme as "dark" | "light")
    }
  }, [location.pathname, setTheme])

  return null
}

function PlaceholderScreen({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">
        {title}
      </h1>
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-background border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm text-center">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
          {title} Screen
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          This page is currently being prepared.
        </p>
      </div>
    </div>
  );
}

function App() {
  const { theme } = useTheme();

  return (
    <Router>
      <ThemeController />
      <Toaster theme={theme} richColors closeButton position="top-right" />
      <Routes>
        {/* Redirect base URL to login page or dashboard */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth routes */}
        <Route path="/login" element={<Auth component="login" />} />
        <Route path="/otp" element={<Auth component="otp" />} />
        <Route path="/forgot-password" element={<Auth component="forgotPassword" />} />

        {/* Protected Dashboard and Sidebar routes in Layout */}
        <Route element={<Layout />}>
          <Route path="/screens" element={<AllScreens />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/probation-management" element={<Probation />} />
          <Route path="/notice-period/resignation" element={<NoticePeriod />} />
          <Route path="/letter-management" element={<LetterManagementDashboard />} />
          <Route path="/master" element={<MasterDashboard />} />
          <Route path="/transaction" element={<PlaceholderScreen title="Transaction" />} />
          <Route path="/report" element={<PlaceholderScreen title="Report" />} />
          <Route path="/other" element={<PlaceholderScreen title="Other" />} />
          <Route path="/salary-process" element={<PlaceholderScreen title="Salary Process" />} />
          <Route path="/leave-management" element={<PlaceholderScreen title="Leave Management" />} />
          <Route path="/da-increment" element={<PlaceholderScreen title="DA Increment Process" />} />
          <Route path="/bonus-process" element={<PlaceholderScreen title="Bonus Process" />} />
          <Route path="/closing-process" element={<PlaceholderScreen title="Closing Process" />} />
          <Route path="/income-tax" element={<PlaceholderScreen title="Income Tax" />} />
          <Route path="/pre-onboarding" element={<PlaceholderScreen title="Pre-onboarding" />} />
          <Route path="/conveyance" element={<PlaceholderScreen title="Conveyance" />} />

          <Route path="/letter">
            <Route path="editor" element={<LetterManagement />} />
            <Route path="generate" element={<LetterGenerator />} />
            <Route path="preview" element={<LetterPreview />} />
          </Route>

          <Route path="/signature">
            <Route path="add" element={<AddSignature />} />
            <Route path="list" element={<SignatureList />} />
          </Route>

          <Route path="/employee">
            <Route path="master" element={<EmployeeMaster />} />
            <Route path="add" element={<AddEmployee />} />
            <Route path="view/:id" element={<AddEmployee />} />
            <Route path="edit/:id" element={<AddEmployee />} />
          </Route>

          <Route path="/grade-designation">
            <Route path="master" element={<GradeDesignationMaster />} />
            <Route path="slab-list" element={<GradeDesignationSlabList />} />
            <Route path="slab-salary" element={<GradeDesignationSlabSalary />} />
            <Route path="slab-salary/add" element={<GradeDesignationSlabSalary />} />
            <Route path="slab-salary/view/:id" element={<GradeDesignationSlabSalary />} />
            <Route path="slab-salary/edit/:id" element={<GradeDesignationSlabSalary />} />
          </Route>

          <Route path="/salary-head">
            <Route path="master" element={<SalaryHeadMaster />} />
            <Route path="add" element={<SalaryHead />} />
            <Route path="view/:id" element={<SalaryHead />} />
            <Route path="edit/:id" element={<SalaryHead />} />
          </Route>

          <Route path="/ptax">
            <Route path="master" element={<ConfigList />} />
            <Route path="add" element={<ConfigForm />} />
            <Route path="edit/:id" element={<ConfigForm />} />
            <Route path="view/:id" element={<ConfigForm />} />
          </Route>

          <Route path="/pf">
            <Route path="master" element={<PFConfigList />} />
            <Route path="add" element={<PFConfigForm />} />
            <Route path="edit/:id" element={<PFConfigForm />} />
            <Route path="view/:id" element={<PFConfigForm />} />
          </Route>

          <Route path="/da">
            <Route path="master" element={<DAConfigList />} />
            <Route path="add" element={<DAConfigForm />} />
            <Route path="edit/:id" element={<DAConfigForm />} />
            <Route path="view/:id" element={<DAConfigForm />} />
          </Route>

          <Route path="/head-management">
            <Route path="master" element={<HeadManagementList />} />
            <Route path="add" element={<HeadLimitForm />} />
            <Route path="edit/:id" element={<HeadLimitForm />} />
            <Route path="view/:id" element={<HeadLimitForm />} />
          </Route>
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
