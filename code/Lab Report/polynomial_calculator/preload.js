const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  loadPolynomials: () => ipcRenderer.invoke("load-polynomials"),
  savePolynomial: (poly) => ipcRenderer.invoke("save-polynomial", poly),
  deletePolynomials: (polys) => ipcRenderer.invoke("delete-polynomials", polys),
  performOperation: (selectRoot, operation, equation, x1, x2) =>
    ipcRenderer.invoke("perform-operation", selectRoot, operation, equation,x1 ,x2 ),
  showErrorDialog: (errorMessage) =>
    ipcRenderer.send("show-error-dialog", errorMessage)
});