const { app, BrowserWindow, ipcMain, dialog, Menu } = require("electron");

const fs = require("fs");
const path = require("path");

const isPackaged = app.isPackaged;

const basePath = app.isPackaged ? 
path.join(process.resourcesPath, 'extraResources') : __dirname;

const { exec } = require("child_process");

const FILE_PATH = path.join(basePath, "polynomials.txt");

function createWindow() {
  const win = new BrowserWindow({
    width: 680,
    height: 700,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile("index.html");
  // win.webContents.openDevTools();

  const emptyMenu = Menu.buildFromTemplate([]);
  Menu.setApplicationMenu(emptyMenu);
}



app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })

  ipcMain.on('show-error-dialog', (event, errorMessage) => {
    dialog.showErrorBox('Error', errorMessage);
  });
  

ipcMain.handle("load-polynomials", () => {
  if (!fs.existsSync(FILE_PATH)) return [];
  return fs.readFileSync(FILE_PATH, "utf-8").split("\n").filter(Boolean);
});

ipcMain.handle("save-polynomial", (event, polynomial) => {
  return new Promise((resolve, reject) => {
    const exePath = path.join(basePath, "lex_yacc.exe");
    const childProcess = exec( `"${exePath}"`, (err, stdout, stderr) => {
      if (err) {
        let errorM = stdout.trim().split("\n");
        resolve(errorM[errorM.length -1]);
      } else {
        fs.appendFileSync(FILE_PATH, `${polynomial}\n`);
        
        const lines = stdout.trim().split("\n");
        let line1 = lines[lines.length - 2] || "";;
        let line2 = lines[lines.length - 1] || "";
        line2 = line2.slice(0, -2);
  
        resolve({ line1, line2 });
      }
    });

    

    childProcess.stdin.write(`${String(polynomial)}\n`);
    childProcess.stdin.end();
  });
});

ipcMain.handle("delete-polynomials", (event, polynomials) => {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(FILE_PATH)) {
      resolve("No polynomials to delete.");
      return;
    }

    const existingPolynomials = fs.readFileSync(FILE_PATH, "utf-8").split("\n").filter(Boolean);
    const updatedPolynomials = existingPolynomials.filter(poly => !polynomials.includes(poly));

    fs.writeFileSync(FILE_PATH, updatedPolynomials.join("\n") + "\n");
    resolve("Selected polynomials deleted successfully!");
  });
});

ipcMain.handle("perform-operation", (event, selectRoot, operation, equation, x1, x2) => {
  return new Promise((resolve, reject) => {
    const exePath = path.join(basePath, "lex_yacc.exe");
    const childProcess = exec(`"${exePath}" ${operation}`, (err, stdout, stderr) => {
      if (err) {
        let errorM = stdout.trim().split("\n");
        resolve(errorM[errorM.length -1]);
      } else {
        const lines = stdout.trim().split("\n");
        let line1 = "";
        let line2 = "";

        if (selectRoot == true) {
          line1 = lines[lines.length - 2] || "";
          line2 = lines[lines.length - 1];
          line2 = line2.slice(0, -2);
          
        } else {
          line1 = "";
          line2 = lines[lines.length - 1];
          line2 = line2.slice(0, -2);
        }

        resolve({ line1, line2 });
      }
    });
    
    if (selectRoot == true) {
      let command = String(`${equation}, ${x1}, ${x2}`);
      console.log(`Writing to stdin: ${equation}, ${x1}, ${x2}`);
      childProcess.stdin.write(`${command}\n`);
    } else {
      childProcess.stdin.write(`${equation}\n`);
    }
    
    childProcess.stdin.end();
  });
});
