// ==========================================
// LEVELUP NOTIFICATION ENGINE
// ==========================================

import { getSettings } from "./settingsCore";

export const NOTIFICATION_KEY = "LEVELUP_NOTIFICATIONS";

const DEFAULT_NOTIFICATIONS = [
  {
    id: "system-initialized",
    type: "SYSTEM",
    title: "SYSTEM INITIALIZED",
    message: "LEVELUP system is online.",
    time: new Date().toISOString(),
    read: false,
  },
];

function readNotificationsStorage() {
  try {
    const raw = localStorage.getItem(NOTIFICATION_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.error("NOTIFICATION LOAD ERROR:", error);
    return null;
  }
}

function saveNotifications(list) {
  try {
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(list));
  } catch (error) {
    console.error("NOTIFICATION SAVE ERROR:", error);
  }
}

export function getNotifications() {
  const saved = readNotificationsStorage();
  if (!saved) {
    const initial = structuredClone(DEFAULT_NOTIFICATIONS);
    saveNotifications(initial);
    return initial;
  }
  return saved;
}

export function createNotificationItem(type, title, message) {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    title,
    message,
    time: new Date().toISOString(),
    read: false,
  };
}

export function pushNotification(type, title, message, options = {}) {
  const settings = getSettings();
  if (!settings.notifications && !options.force) {
    return getNotifications();
  }

  const current = getNotifications();
  const next = [createNotificationItem(type, title, message), ...current].slice(0, 100);
  saveNotifications(next);
  return next;
}

export function markNotificationRead(id) {
  const updated = getNotifications().map((item) =>
    item.id === id ? { ...item, read: true } : item
  );
  saveNotifications(updated);
  return updated;
}

export function markAllNotificationsRead() {
  const updated = getNotifications().map((item) => ({
    ...item,
    read: true,
  }));
  saveNotifications(updated);
  return updated;
}

export function deleteNotificationById(id) {
  const updated = getNotifications().filter((item) => item.id !== id);
  saveNotifications(updated);
  return updated;
}

export function clearAllNotifications() {
  saveNotifications([]);
  return [];
}

export function restoreSystemNotification() {
  const updated = [
    createNotificationItem("SYSTEM", "SYSTEM INITIALIZED", "LEVELUP system is online."),
    ...getNotifications(),
  ].slice(0, 100);
  saveNotifications(updated);
  return updated;
}

export function getUnreadNotificationCount() {
  return getNotifications().filter((item) => !item.read).length;
}
