const { app, BrowserWindow, dialog, shell } = require('electron');
const path = require('path');
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1100, height: 760, autoHideMenuBar: true, backgroundColor: '#081a45' });
  w.loadFile(path.join(__dirname, '../www/index.html'));
  w.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow' };
  });
  w.on('close', e => {
    const pilih = dialog.showMessageBoxSync(w, { type: 'question', title: 'AlatEvo', message: 'Keluar dari AlatEvo?', buttons: ['Batal', 'Keluar'], defaultId: 0, cancelId: 0 });
    if (pilih !== 1) e.preventDefault();
  });
});
app.on('window-all-closed', () => app.quit());
