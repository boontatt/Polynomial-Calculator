const polynomialInput = document.getElementById("polynomialInput");
const addPolynomialButton = document.getElementById("addPolynomialButton");
const polynomialList = document.getElementById("polynomialList");
const equationBox = document.getElementById("equation");
const resultBox = document.getElementById("results");
const selectButton = document.getElementById("selectButton");
const deleteButton = document.getElementById("deleteButton");
const clearButton = document.getElementById("clearButton");
const rootValues = document.getElementById("rootValues");
const intervalX1 = document.getElementById("interval-x1");
const intervalX2 = document.getElementById("interval-x2");

const intervalContainer = document.getElementById("intervalContainer");
const operationsSection = document.getElementById("operationsSection");
const resultSection = document.getElementById("resultSection");
const rootSection = document.getElementById("rootContainer");

let selectMode = false;
let selectedPolynomials = new Set();
let selectRoot = false;

async function loadPolynomials() {
  const polynomials = await window.api.loadPolynomials();
  polynomialList.innerHTML = "";
  polynomials.forEach((poly) => addPolynomialToList(poly));
}

function addPolynomialToList(poly) {
  const li = document.createElement("li");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.addEventListener("click", (event) => {
    if (!selectMode) {
      event.target.checked = true;
      setTimeout(() => {
        event.target.checked = false;
      }, 200);
      equationBox.value += `(${poly})`;
    } else {
      if (event.target.checked) {
        selectedPolynomials.add(poly);
      } else {
        selectedPolynomials.delete(poly);
      }
    }
  });

  li.appendChild(checkbox);
  li.appendChild(document.createTextNode(poly));
  polynomialList.appendChild(li);
}

selectButton.addEventListener("click", () => {
  selectMode = !selectMode;
  if (selectMode) {
    selectButton.textContent = "Deselect";
    deleteButton.style.display = "inline-block";
  } else {
    selectButton.textContent = "Select";
    deleteButton.style.display = "none";
    selectedPolynomials.clear();
  }

    const checkboxes = polynomialList.querySelectorAll("input[type='checkbox']");
    checkboxes.forEach((checkbox) => {
    checkbox.checked = false;
    });
});

clearButton.addEventListener("click", () => {
    equationBox.value = "";
    selectRoot = false;
    intervalContainer.style.display = "none";
    rootSection.style.display = "none";
    operationsSection.style.flex = "1";
    resultSection.style.flex = "0.8";
  });

deleteButton.addEventListener("click", async () => {
  if (selectMode && selectedPolynomials.size > 0) {
    const response = await window.api.deletePolynomials(Array.from(selectedPolynomials));
    if (response.startsWith("Error")) {
      alert(response); 
    } else {
      loadPolynomials();
      selectedPolynomials.clear();
    }
  }
});

addPolynomialButton.addEventListener("click", async () => {
  let input = polynomialInput.value.trim();
  if (input) {
    const result = await window.api.savePolynomial(String(input));

    if (result.line2) {
      console.log(result.line2);
      polynomialInput.value = "";
      loadPolynomials();
    } else {
      console.log("error!", result);
      window.api.showErrorDialog(result);
    }
  }
});

function addOperationToFront(operation) {
  let equation = equationBox.value.trim();
  if (equation.startsWith("diff") || equation.startsWith("integrate") || equation.startsWith("root")) {
    equation = equation.replace(/^(diff|integrate|root)\s*/, "");
  }
  equationBox.value = `${operation} ${equation}`;
}

document.getElementById("addButton").addEventListener("click", () => {
  equationBox.value += " + ";
});

document.getElementById("subtractButton").addEventListener("click", () => {
  equationBox.value += " - ";
});

document.getElementById("multiplyButton").addEventListener("click", () => {
  equationBox.value += " * ";
});

document.getElementById("rootButton").addEventListener("click", () => {
  addOperationToFront("root");
  selectRoot = true;
  intervalContainer.style.display = "block";
  rootSection.style.display = "block";
  operationsSection.style.flex = "1";
  resultSection.style.flex = "0.8";
});

document.getElementById("derivativeButton").addEventListener("click", () => {
  addOperationToFront("diff");
  intervalContainer.style.display = "none";
  rootSection.style.display = "none";
  operationsSection.style.flex = "1";
  resultSection.style.flex = "0.8";
});

document.getElementById("integrateButton").addEventListener("click", () => {
  addOperationToFront("integrate");
  intervalContainer.style.display = "none";
  rootSection.style.display = "none";
  operationsSection.style.flex = "1";
  resultSection.style.flex = "0.8";
});

document.getElementById("calculateButton").addEventListener("click", async () => { 
  const operation = "calculate"; 

  let x1 = intervalX1.value || '0';
  let x2 = intervalX2.value || '1';

  console.log(x1, x2);
  console.log(String(x2));

  const result = await window.api.performOperation(selectRoot, operation, equationBox.value, x1, x2); 

  if (result.line2) {
    console.log(result);
    if (selectRoot == true) {
      console.log("Root");
      rootBox.value = result.line1;
    }

    resultBox.textContent = result.line2;
  } else {
    console.log("error!", result.line2);
    resultBox.textContent = result; 
  }
}); 

loadPolynomials();