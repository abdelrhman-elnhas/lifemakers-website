"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface IOSNavigator extends Navigator {
  standalone?: boolean;
}

interface WindowWithMSStream extends Window {
  MSStream?: unknown;
}

export type InstallAppButtonVariant = "popup" | "footer";

interface InstallAppButtonProps {
  variant?: InstallAppButtonVariant;
  className?: string;
}

interface InstallStateSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOSSafari: boolean;
  isMobileOrTablet: boolean;
  isDismissed: boolean;
}

const DISMISS_STORAGE_KEY = "lifemakers-install-popup-dismissed";

const sharedState: InstallStateSnapshot = {
  deferredPrompt: null,
  isInstalled: false,
  isIOSSafari: false,
  isMobileOrTablet: false,
  isDismissed: false,
};

const listeners = new Set<() => void>();
let activeMounts = 0;
let listenersAttached = false;
let standaloneMediaQuery: MediaQueryList | null = null;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function detectStandalone(): boolean {
  const isStandaloneMedia = window.matchMedia(
    "(display-mode: standalone)"
  ).matches;
  const isIOSStandalone =
    (window.navigator as IOSNavigator).standalone === true;
  return isStandaloneMedia || isIOSStandalone;
}

function detectIOSSafari(): boolean {
  const ua = window.navigator.userAgent;
  const isMSStream = Boolean((window as WindowWithMSStream).MSStream);
  if (isMSStream) return false;

  const isIOSDevice =
    /iPad|iPhone|iPod/i.test(ua) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1);

  if (!isIOSDevice) return false;

  const isSafari =
    /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);

  return isSafari;
}

function detectMobileOrTablet(): boolean {
  const ua = window.navigator.userAgent;
  const isMSStream = Boolean((window as WindowWithMSStream).MSStream);
  if (isMSStream) return false;

  const isMobileOrTabletUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|Mobile/i.test(
      ua
    );
  const isIPadOS =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;

  return isMobileOrTabletUA || isIPadOS;
}

function readDismissedFlag(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function handleBeforeInstallPrompt(event: Event) {
  const promptEvent = event as BeforeInstallPromptEvent;
  promptEvent.preventDefault();
  sharedState.deferredPrompt = promptEvent;
  notifyListeners();
}

function handleAppInstalled() {
  sharedState.isInstalled = true;
  sharedState.deferredPrompt = null;
  notifyListeners();
}

function handleDisplayModeChange(event: MediaQueryListEvent) {
  if (event.matches) {
    sharedState.isInstalled = true;
    sharedState.deferredPrompt = null;
    notifyListeners();
  }
}

function attachGlobalListeners() {
  if (listenersAttached) return;

  sharedState.isInstalled = detectStandalone();
  sharedState.isIOSSafari = detectIOSSafari();
  sharedState.isMobileOrTablet = detectMobileOrTablet();
  sharedState.isDismissed = readDismissedFlag();

  window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  window.addEventListener("appinstalled", handleAppInstalled);

  standaloneMediaQuery = window.matchMedia("(display-mode: standalone)");
  standaloneMediaQuery.addEventListener("change", handleDisplayModeChange);

  listenersAttached = true;
}

function detachGlobalListeners() {
  if (!listenersAttached) return;

  window.removeEventListener(
    "beforeinstallprompt",
    handleBeforeInstallPrompt
  );
  window.removeEventListener("appinstalled", handleAppInstalled);
  standaloneMediaQuery?.removeEventListener(
    "change",
    handleDisplayModeChange
  );
  standaloneMediaQuery = null;

  listenersAttached = false;
}

export function InstallAppButton({
  variant = "popup",
  className,
}: InstallAppButtonProps) {
  const [mounted, setMounted] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOSSafari, setIsIOSSafari] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [iosDialogOpen, setIosDialogOpen] = useState(false);

  useEffect(() => {
    const syncFromShared = () => {
      setDeferredPrompt(sharedState.deferredPrompt);
      setIsInstalled(sharedState.isInstalled);
      setIsIOSSafari(sharedState.isIOSSafari);
      setIsMobileOrTablet(sharedState.isMobileOrTablet);
      setIsDismissed(sharedState.isDismissed);
    };

    listeners.add(syncFromShared);
    activeMounts += 1;
    attachGlobalListeners();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    syncFromShared();

    return () => {
      listeners.delete(syncFromShared);
      activeMounts -= 1;

      if (activeMounts === 0) {
        detachGlobalListeners();
      }
    };
  }, []);

  if (!mounted || isInstalled) {
    return null;
  }

  const canPromptNatively = deferredPrompt !== null;

  if (!canPromptNatively && !isIOSSafari) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } finally {
        sharedState.deferredPrompt = null;
        notifyListeners();
      }
      return;
    }

    if (isIOSSafari) {
      setIosDialogOpen(true);
    }
  };

  const handleDismissPopup = () => {
    sharedState.isDismissed = true;
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    notifyListeners();
  };

  const iosDialog = isIOSSafari ? (
    <Dialog open={iosDialogOpen} onOpenChange={setIosDialogOpen}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تثبيت التطبيق على جهازك</DialogTitle>
          <DialogDescription>
            لإضافة تطبيق جمعية صناع الحياة إلى شاشتك الرئيسية في متصفح Safari،
            اتبع الخطوات التالية:
          </DialogDescription>
        </DialogHeader>

        <ol className="space-y-3 text-sm text-foreground">
          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/60 p-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
              1
            </span>
            <div className="flex-1 text-start leading-relaxed">
              اضغط على زر المشاركة{" "}
              <span className="inline-flex items-center gap-1 rounded-md bg-background px-2 py-0.5 font-bold text-primary ring-1 ring-border">
                <Share className="size-3.5" aria-hidden="true" />
                مشاركة
              </span>{" "}
              في شريط المتصفح.
            </div>
          </li>

          <li className="flex items-start gap-3 rounded-xl border border-border bg-muted/60 p-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
              2
            </span>
            <div className="flex-1 text-start leading-relaxed">
              مرّر للأسفل واختر{" "}
              <span className="inline-flex items-center gap-1 rounded-md bg-background px-2 py-0.5 font-bold text-primary ring-1 ring-border">
                <PlusSquare className="size-3.5" aria-hidden="true" />
                إضافة إلى الشاشة الرئيسية
              </span>
              .
            </div>
          </li>
        </ol>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary-hover font-bold"
            >
              حسناً، فهمت
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ) : null;

  if (variant === "footer") {
    return (
      <>
        <Button
          type="button"
          variant="outline"
          onClick={handleInstallClick}
          aria-label="ثبّت التطبيق"
          className={cn(
            "h-auto gap-2 rounded-full bg-secondary/15 hover:bg-secondary text-secondary hover:text-primary border border-secondary/40 hover:border-secondary font-bold px-5 min-h-11 text-xs sm:text-sm shadow-sm transition-all whitespace-nowrap",
            className
          )}
        >
          <Download className="size-4 shrink-0" aria-hidden="true" />
          <span>ثبّت التطبيق</span>
        </Button>
        {iosDialog}
      </>
    );
  }

  if (variant === "popup" && !isMobileOrTablet) {
    return null;
  }

  return (
    <>
      <AnimatePresence>
        {!isDismissed && (
          <motion.aside
            key="pwa-install-popup"
            dir="rtl"
            role="region"
            aria-label="تثبيت التطبيق"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "fixed bottom-22 inset-x-4 sm:inset-x-auto sm:bottom-8 sm:start-8 sm:w-92 z-60 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-4 shadow-2xl shadow-primary/15",
              className
            )}
          >
            <button
              type="button"
              onClick={handleDismissPopup}
              aria-label="إغلاق إشعار التثبيت"
              className="absolute top-3 end-3 inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex items-start gap-3 pe-8">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15">
                <Smartphone className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1 text-start">
                <p className="text-sm font-black text-primary leading-snug">
                  تطبيق صناع الحياة
                </p>
                <p className="mt-1 text-xs text-text-body leading-relaxed">
                  ثبّت التطبيق على جهازك للوصول السريع وتصفح أسهل في أي وقت.
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <Button
                type="button"
                onClick={handleInstallClick}
                aria-label="ثبّت التطبيق"
                className="h-auto flex-1 gap-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold py-2.5 px-4 text-xs sm:text-sm shadow-md transition-all"
              >
                <Download className="size-4 shrink-0" aria-hidden="true" />
                <span>ثبّت التطبيق</span>
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      {iosDialog}
    </>
  );
}

export default InstallAppButton;
