import { useEffect, useState, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { Link, useNavigate, useLocation, matchPath } from "react-router-dom"

import {
  LayoutDashboard,
  Database,
  // ArrowRightLeft,
  // BarChart3,
  // MoreHorizontal,
  // Wallet,
  // Calendar,
  // TrendingUp,
  // Gift,
  // Lock,
  // Calculator,
  // UserPlus,
  // MapPin,
  // Clock,
  Mail,
  LogOut,
  type LucideIcon
} from "lucide-react";

import logo from "../assets/WhiteLogo.png"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button";
import RenderWithTooltip from "@/utils/RenderWithTooltip";

type TSidebarItems = {
  label: string,
  href: string,
  icon: LucideIcon
  subRoutes?: string[]
}

export default function SidebarComponent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar } = useSidebar()

  const setOpenRef = useRef(setOpen);
  const setOpenMobileRef = useRef(setOpenMobile);
  useEffect(() => {
    setOpenRef.current = setOpen;
    setOpenMobileRef.current = setOpenMobile;
  });

  const prevIsMobileRef = useRef(isMobile);
  useEffect(() => {
    if (isMobile) {
      setOpenRef.current(false);
      setOpenMobileRef.current(false);
    } else {
      setOpenMobileRef.current(false);
      if (prevIsMobileRef.current) {
        setOpenRef.current(true);
      }
    }
    prevIsMobileRef.current = isMobile;
  }, [isMobile]);

  const closeMobileSidebar = () => {
    if (isMobile) {
      setOpen(false);
      setOpenMobile(false);
    }
  };

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector('[data-slot="scroll-area-viewport"]');
    if (!viewport) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = viewport as HTMLElement;
      setShowTopShadow(scrollTop > 10);
      setShowBottomShadow(scrollTop + clientHeight < scrollHeight - 10);
    };

    viewport.addEventListener("scroll", handleScroll);
    // Initial check
    handleScroll();

    const resizeObserver = new ResizeObserver(handleScroll);
    resizeObserver.observe(viewport);

    const content = viewport.firstElementChild;
    if (content) {
      resizeObserver.observe(content);
    }

    return () => {
      viewport.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
    };
  }, [open, openMobile]);

  const sidebarItems: TSidebarItems[] = [
    // { label: "EasyPayPack", icon: Home, href: "/screens" },
    { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    {
      label: "Master",
      icon: Database,
      href: "/master",
      subRoutes: [
        '/employee/master',
        '/employee/add',
        '/grade-designation/master',
        '/grade-designation/slab-list',
        '/grade-designation/slab-salary',
        '/grade-designation/slab-salary/add',
        '/grade-designation/slab-salary/view/:id',
        '/grade-designation/slab-salary/edit/:id',
        '/salary-head/master',
        '/salary-head/add',
        '/salary-head/edit/:id',
        '/ptax/master',
        '/ptax/add',
        '/ptax/edit/:id',
        '/ptax/view/:id',
        '/pf/master',
        '/pf/add',
        '/pf/edit/:id',
        '/pf/view/:id',
        '/da/master',
        '/da/add',
        '/da/edit/:id',
        '/da/view/:id',
        '/head-management/master',
        '/head-management/add',
        '/head-management/edit/:id',
        '/head-management/view/:id',
      ],
    },
    // { label: "Transaction", icon: ArrowRightLeft, href: "/transaction" },
    // { label: "Report", icon: BarChart3, href: "/report" },
    // { label: "Other", icon: MoreHorizontal, href: "/other" },
    // { label: "Salary Process", icon: Wallet, href: "/salary-process" },
    // { label: "Leave Management", icon: Calendar, href: "/leave-management" },
    // { label: "DA Increment Process", icon: TrendingUp, href: "/da-increment" },
    // { label: "Bonus Process", icon: Gift, href: "/bonus-process" },
    // { label: "Closing Process", icon: Lock, href: "/closing-process" },
    // { label: "Income Tax", icon: Calculator, href: "/income-tax" },
    // { label: "Pre-onboarding", icon: UserPlus, href: "/pre-onboarding" },
    // { label: "Conveyance", icon: MapPin, href: "/conveyance" },
    // { label: "Probation Management", icon: Clock, href: "/probation-management" },
    // { label: "Resignation / Notice Period", icon: LogOut, href: "/notice-period/resignation" },
    {
      label: "Letter Management",
      icon: Mail,
      href: "/letter-management",
      subRoutes: [
        '/letter/generate',
        '/letter/editor',
        '/letter/preview',
        '/signature/add',
        '/signature/list',
      ],
    },
  ];

  const renderSidebarItems = () => {
    return (
      <SidebarGroup className="p-0">
        <SidebarMenu className={open || openMobile ? 'gap-1' : 'gap-0'}>
          {sidebarItems.map((item, subIdx) => {
            const isActive = [item.href, ...(item?.subRoutes ?? [])].some((route) =>
              Boolean(matchPath({ path: route, end: true }, location.pathname))
            );
            return (
              <SidebarMenuItem key={subIdx}>
                {
                  (open || openMobile) ? (
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={`text-md font-medium h-auto py-0 text-white active:bg-black/20 active:text-white transition-all duration-200 ease-in-out cursor-pointer ${isActive
                        ? "bg-white text-theme rounded-sm data-[active=true]:bg-white data-[active=true]:text-theme hover:bg-white hover:text-theme active:bg-white active:text-theme"
                        : `my-0 ${(open || openMobile) ? '' : 'hover:my-1.5'} hover:bg-black/20 hover:text-white hover:rounded-sm`
                        }`}
                    >
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={closeMobileSidebar}
                        className={`flex w-full items-center gap-3 text-sm font-medium py-1.5 ${open ? 'px-1' : ''} leading-relaxed transition-colors`}
                      >
                        {/* Indicator bar */}
                        <item.icon style={{ ...(open && { height: '20px', width: '20px' }) }} />

                        {item.label}
                      </Link>
                    </SidebarMenuButton>
                  ) : (
                    <RenderWithTooltip
                      side="right"
                      onlyOnOverflow={false}
                      content={item.label}
                      trigger={
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className={`text-md font-medium text-white active:bg-black/20 active:text-white cursor-pointer ${isActive
                            ? "bg-white text-theme rounded-sm data-[active=true]:bg-white data-[active=true]:text-theme hover:bg-white hover:text-theme active:bg-white active:text-theme my-1"
                            : `my-0 hover:bg-black/20 hover:text-white hover:rounded-sm`
                            }`}
                        >
                          <Link
                            key={item.href}
                            to={item.href}
                            onClick={closeMobileSidebar}
                            className="flex w-full items-center justify-center text-sm font-medium py-1.5 leading-relaxed transition-colors"
                          >
                            {/* Indicator bar */}
                            <item.icon />
                          </Link>
                        </SidebarMenuButton>
                      }
                    />
                  )
                }
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroup >
    )
  }

  return (
    <Sidebar collapsible="icon" className="cursor-pointer h-full flex shrink-0 border-r-0 z-41 selection:bg-white selection:text-theme">
      <div className="flex flex-col h-full bg-linear-to-r from-theme to-theme-secondary">
        <SidebarHeader className={`flex flex-row items-center ${(open || openMobile) ? 'justify-between gap-2' : 'justify-center'} p-2`}>
          {(open || openMobile) ? (
            <>
              <div className="flex-1 min-w-0 h-18 cursor-pointer"
                onClick={() => {
                  closeMobileSidebar();
                  navigate('/dashboard');
                }}
              >
                <div
                  className="bg-white w-full h-full"
                  style={{
                    maskImage: `url(${logo})`,
                    WebkitMaskImage: `url(${logo})`,

                    maskSize: 'cover',
                    WebkitMaskSize: 'cover',

                    maskRepeat: 'no-repeat',
                    WebkitMaskRepeat: 'no-repeat',

                    maskPosition: 'center',
                    WebkitMaskPosition: 'center',
                  }}
                />
              </div>
              <RenderWithTooltip
                side="right"
                onlyOnOverflow={false}
                content="Close Sidebar"
                trigger={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={toggleSidebar}
                    className="shrink-0 rounded-sm cursor-pointer text-white hover:bg-white! hover:text-theme!"
                  >
                    <ChevronLeft />
                  </Button>
                }
              />
            </>
          ) : (
            <RenderWithTooltip
              side="right"
              onlyOnOverflow={false}
              content="Open Sidebar"
              trigger={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={toggleSidebar}
                  className="rounded-sm cursor-pointer text-white hover:bg-white! hover:text-theme!"
                >
                  <ChevronRight />
                </Button>
              }
            />
          )}
        </SidebarHeader>
        <SidebarContent className={`pl-2 cursor-default transition-all ease-in-out duration-200 overflow-hidden relative`}>
          {/* Top Shadow - shown when content is scrollable above */}
          <div className={`absolute top-0 left-0 right-0 h-10 z-20 pointer-events-none transition-opacity duration-300 ${showTopShadow ? 'opacity-100' : 'opacity-0'} bg-linear-to-b from-black/15 to-transparent`} />

          <ScrollArea ref={scrollAreaRef} className={`h-full flex ${open || openMobile ? 'pr-3' : ''}`} showScrollbar={open || openMobile}>
            <div className={`flex flex-col ${open || openMobile ? 'gap-3' : 'gap-0'}`}>
              {renderSidebarItems()}
            </div>
          </ScrollArea>

          {/* Bottom Shadow - shown when content is scrollable below */}
          <div className={`absolute bottom-0 left-0 right-0 h-10 z-20 pointer-events-none transition-opacity duration-300 ${showBottomShadow ? 'opacity-100' : 'opacity-0'} bg-linear-to-t from-black/15 to-transparent`} />
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            {/* This is what shows in icon-collapsed mode */}
            <SidebarMenuItem className="flex flex-col gap-1">
              {(open || openMobile) ? (
                <SidebarMenuButton
                  onClick={() => {
                    closeMobileSidebar();
                    navigate("/login");
                  }}
                  className="cursor-pointer text-md font-medium text-white hover:bg-black/20! hover:text-white! gap-3"
                >
                  <LogOut /> Log out
                </SidebarMenuButton>
              ) : (
                <RenderWithTooltip
                  side="right"
                  onlyOnOverflow={false}
                  content="Log out"
                  trigger={
                    <SidebarMenuButton
                      onClick={() => {
                        closeMobileSidebar();
                        navigate("/login");
                      }}
                      className="cursor-pointer justify-center text-md font-medium text-white hover:bg-black/20! hover:text-white!"
                    >
                      <LogOut />
                    </SidebarMenuButton>
                  }
                />
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </div>
    </Sidebar>
  )
}