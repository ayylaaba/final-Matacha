'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GlobalContext } from "@/app/index";
import LogoutButton from "@/components/Logout/LogoutButton";

import {
    Home,
    User,
    Settings,
    LogOut,
    MessageCircle,
    Users,
    Map,
    Bell
} from "lucide-react";
import { useContext } from "react";

export default function LeftSideNavbar() {
    const pathname = usePathname?.() || "/";
    const context = useContext(GlobalContext);
    if (!context)
        throw new Error("NotificationDisplay must be used within NotificationProvider");

    const { AllMessagesCount, notificationsCount } = context;

    const navItems = [
        { href: "/home", label: "Home", icon: Home, notificationsCount: 0 },
        // { href: `/profile/${this_user.id}`, label: "Profile", icon: User, notificationsCount: 0 },
        { href: "/notifications", label: "Notifications", icon: Bell, notificationsCount: notificationsCount },
        { href: "/chat", label: "Messages", icon: MessageCircle, notificationsCount: AllMessagesCount },
        { href: "/friends", label: "Friends", icon: Users, notificationsCount: 0 },
        { href: "/map", label: "Map", icon: Map, notificationsCount: 0 },
        { href: "/edit", label: "Edit", icon: Settings, notificationsCount: 0 },
        // { href: "/logout", label: "Logout", icon: LogOut, notificationsCount: 0 },
    ];

    return (
        <nav className="rounded-xl border border-slate-200 py-2 flex md:flex-col items-center w-full">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                    <Tooltip key={item.href}>
                        <TooltipTrigger asChild>
                        <Link href={item.href} className="w-full flex justify-center">
                            <Button
                            variant="ghost"
                            size="icon"
                            aria-label={item.label}
                            className={`relative cursor-pointer w-8 md:w-12 h-8 md:h-12 rounded-lg flex items-center justify-center ${
                                isActive
                                ? "ring-1 ring-slate-300"
                                : "hover:scale-105"
                            }`}
                            >
                            <Icon className="w-5 h-5" />
                            {item.notificationsCount > 0 && (
                                <span className="absolute top-1 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                                {item.notificationsCount}
                                </span>
                            )}
                            </Button>
                        </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                        <p>{item.label}</p>
                        </TooltipContent>
                    </Tooltip>
                );
            })}
            <LogoutButton />
            </nav>
    );
}