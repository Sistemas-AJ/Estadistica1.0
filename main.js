const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let flaskProcess = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Intenta cargar la URL del frontend de Vite repetidamente hasta que esté disponible
  const frontendUrl = 'http://localhost:5173';
  const tryLoad = () => {
    win.loadURL(frontendUrl).catch(() => {
      setTimeout(tryLoad, 1000);
    });
  };
  tryLoad();
}

app.whenReady().then(() => {
  // Inicia el backend Flask usando el Python del entorno virtual
  const backendPath = path.join(__dirname, 'backend', 'server.py');
  const pythonPath = path.join(__dirname, '..', '.venv', 'Scripts', 'python.exe');
  const spawnOptions = {
    cwd: path.join(__dirname, 'backend'),
    shell: true,
    detached: true
  };
  if (process.platform === 'win32') {
    spawnOptions['stdio'] = 'ignore';
    spawnOptions['windowsHide'] = true;
  }
  flaskProcess = spawn(pythonPath, [backendPath, '5000'], spawnOptions);
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (flaskProcess) flaskProcess.kill();
    app.quit();
  }
});
