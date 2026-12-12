"use client";

import type { ReactNode } from "react";

import { BottomNav } from "@/components/layout/BottomNav";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { StatsBar } from "@/components/layout/StatsBar";
import { ToastStack } from "@/components/ui/ToastStack";
import { ResetDemoProgressDialog } from "@/features/settings/ResetDemoProgressDialog";

/**
 * Responsive Duolingo shell: desktop 3-column, tablet icon rail, mobile bottom nav.
 * `overflow-x-clip` keeps horizontal clipping without creating a scroll container
 * that would break sticky sidebars. The mobile stats wrapper is itself sticky so
 * unit banners can sit cleanly underneath it while the path scrolls.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen overflow-x-clip bg-duo-page">
      <LeftSidebar />
      <div className="flex min-w-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-30 lg:hidden">
            <StatsBar placement="header" />
          </div>
          <main className="min-w-0 flex-1 px-3 pt-4 pb-24 md:pb-8 lg:pt-6">{children}</main>
        </div>
        <RightSidebar />
      </div>
      <BottomNav />
      <ToastStack />
      <ResetDemoProgressDialog />
    </div>
  );
}
