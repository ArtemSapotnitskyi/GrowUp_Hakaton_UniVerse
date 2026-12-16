import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import NotificationBanner, { NotificationVariant } from "./NotificationBanner";

export interface NotificationOptions {
  title?: string;
  message: string;
  variant?: NotificationVariant;
  duration?: number;
}

interface ActiveNotification extends NotificationOptions {
  id: number;
}

interface NotificationContextValue {
  showNotification: (options: NotificationOptions) => void;
  hideNotification: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const nextIdRef = useRef(0);
  const [notification, setNotification] = useState<ActiveNotification | null>(
    null,
  );

  const showNotification = useCallback((options: NotificationOptions) => {
    nextIdRef.current += 1;
    setNotification({
      ...options,
      id: nextIdRef.current,
    });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const value = useMemo(
    () => ({ showNotification, hideNotification }),
    [showNotification, hideNotification],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationBanner
        triggerKey={notification?.id}
        visible={Boolean(notification)}
        title={notification?.title}
        message={notification?.message ?? null}
        variant={notification?.variant ?? "info"}
        duration={notification?.duration}
        onHide={hideNotification}
      />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return ctx;
}
