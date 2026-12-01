import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { hapticSound } from '../utils/audio';

interface BackNavigationContext {
  hasOpenOverlay: boolean;
  closeTopOverlay: () => void;
  hasSearchQuery: boolean;
  clearSearchQuery: () => void;
  isOnPrimaryTab: boolean;
  returnToPrimaryTab: () => void;
}

export function useAndroidNative(nav: BackNavigationContext) {
  const [exitToastVisible, setExitToastVisible] = useState(false);
  const lastBackPressRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const navRef = useRef(nav);

  navRef.current = nav;

  const isNativeAndroid =
    Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

  // Configure native StatusBar & hide SplashScreen cleanly after hydration
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const initNativeChrome = async () => {
      try {
        if (Capacitor.getPlatform() === 'android') {
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setBackgroundColor({ color: '#FBF9F5' });
        }
      } catch {
        // Ignore if StatusBar plugin is unavailable on older WebView
      }

      try {
        await SplashScreen.hide({ fadeOutDuration: 280 });
      } catch {
        // Ignore if SplashScreen already auto-hid
      }
    };

    initNativeChrome();
  }, []);

  // Intercept Android hardware / HyperOS edge-swipe back button
  useEffect(() => {
    if (!isNativeAndroid) return;

    let removeListener: (() => Promise<void>) | null = null;

    const setupBackHandler = async () => {
      try {
        const handle = await CapApp.addListener('backButton', () => {
          const current = navRef.current;

          // 1. Close topmost open modal or drawer
          if (current.hasOpenOverlay) {
            current.closeTopOverlay();
            hapticSound.playDetentClick('tick');
            return;
          }

          // 2. Clear active search filter
          if (current.hasSearchQuery) {
            current.clearSearchQuery();
            hapticSound.playDetentClick('tick');
            return;
          }

          // 3. Return from secondary tab back to main dual-track matrix
          if (!current.isOnPrimaryTab) {
            current.returnToPrimaryTab();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            hapticSound.playDetentClick('tick');
            return;
          }

          // 4. Double-press within 2 seconds to exit cleanly
          const now = Date.now();
          if (now - lastBackPressRef.current < 2000) {
            if (toastTimerRef.current !== null) {
              window.clearTimeout(toastTimerRef.current);
            }
            setExitToastVisible(false);
            CapApp.exitApp();
            return;
          }

          lastBackPressRef.current = now;
          setExitToastVisible(true);
          hapticSound.playDetentClick('tick');

          if (toastTimerRef.current !== null) {
            window.clearTimeout(toastTimerRef.current);
          }
          toastTimerRef.current = window.setTimeout(() => {
            setExitToastVisible(false);
          }, 2000);
        });

        removeListener = () => handle.remove();
      } catch {
        // Fallback silently when running outside native shell
      }
    };

    setupBackHandler();

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (removeListener) {
        removeListener().catch(() => {});
      }
    };
  }, [isNativeAndroid]);

  return {
    isNativeAndroid,
    exitToastVisible,
  };
}
