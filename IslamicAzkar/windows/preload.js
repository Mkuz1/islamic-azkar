// The only bridge between the app's pages and Windows: a few named actions, no Node access.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("azkarDesktop", {
  getSettings: () => ipcRenderer.invoke("desk:get-settings"),
  setSettings: s => ipcRenderer.invoke("desk:set-settings", s),
  testReminder: () => ipcRenderer.invoke("desk:test-reminder"),
  open: route => ipcRenderer.invoke("desk:open", String(route || "")),
  quit: () => ipcRenderer.invoke("desk:quit"),
  bannerAction: action => ipcRenderer.invoke("desk:banner", String(action)),
  bannerSize: height => ipcRenderer.invoke("desk:banner-size", Number(height) || 0),
  onNavigate: cb => ipcRenderer.on("desk:navigate", (_e, route) => cb(String(route))),
});
