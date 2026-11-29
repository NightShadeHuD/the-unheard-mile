import electron = require("electron");
import type { ChapterBridge, ChapterFrame } from "./bridge.js";

const { contextBridge, ipcRenderer } = electron;
const bridge: ChapterBridge = {
  read: () => ipcRenderer.invoke("chapter:read", 1),
  command: (input) => ipcRenderer.invoke("chapter:command", input),
  observe(listener) {
    const forward = (_event: Electron.IpcRendererEvent, frame: ChapterFrame) =>
      listener(frame);
    ipcRenderer.on("chapter:frame", forward);
    return () => ipcRenderer.removeListener("chapter:frame", forward);
  },
};
contextBridge.exposeInMainWorld("chapter", bridge);
