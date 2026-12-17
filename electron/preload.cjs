const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('pentaposDesktop', {
  isElectron: true,
  platform: process.platform,
})
