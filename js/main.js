const productName = document.getElementById('ProductName');
const productCategory = document.getElementById('ProductCategory');
const productPrice = document.getElementById('ProductPrice');
const productTax = document.getElementById('ProductTax');
const productProfit = document.getElementById('ProductProfit');
const productDiscount = document.getElementById('ProductDiscount');
const productSaleCost = document.getElementById('ProductSaleCost');
const productNetProfit = document.getElementById('ProductNetProfit');
const productURLImage = document.getElementById('ProductURLImage');
const productQuantity = document.getElementById('ProductQuantity');

const addBtn = document.getElementById('AddProduct');
const resetBtn = document.getElementById('ResetInputs');
const tableBody = document.querySelector('#collectData tbody');
const tableContainer = document.querySelector('.tableContainer');

let products = [];
let editingIndex = null;

// ================== Validation ==================
function showError(input, message) {
  let error = input.nextElementSibling;
  if (error && error.classList.contains("error-message")) {
    error.textContent = message;
  }
  input.classList.add("error");
}

function clearError(input) {
  let error = input.nextElementSibling;
  if (error && error.classList.contains("error-message")) {
    error.textContent = "";
  }
  input.classList.remove("error");
}

function validateInputs() {
  let valid = true;

  if (productName.value.trim().length < 3) {
    showError(productName, "Product Name must be at least 3 characters");
    valid = false;
  } else clearError(productName);

  if (productCategory.value.trim().length < 3) {
    showError(productCategory, "Product Category must be at least 3 characters");
    valid = false;
  } else clearError(productCategory);

  if (!(parseFloat(productPrice.value) > 0)) {
    showError(productPrice, "Write a positive number");
    valid = false;
  } else clearError(productPrice);

  if (!(parseFloat(productTax.value) >= 0)) {
    showError(productTax, "Write a positive number");
    valid = false;
  } else clearError(productTax);

  if (!(parseFloat(productProfit.value) >= 0)) {
    showError(productProfit, "Write a positive number");
    valid = false;
  } else clearError(productProfit);

  if (!(parseFloat(productDiscount.value) >= 0)) {
    showError(productDiscount, "Write a positive number");
    valid = false;
  } else clearError(productDiscount);

  if (!(parseInt(productQuantity.value) > 0)) {
    showError(productQuantity, "Write a positive number");
    valid = false;
  } else clearError(productQuantity);

  let urlPattern = /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp))$/i;
  if (!urlPattern.test(productURLImage.value.trim())) {
    showError(productURLImage, "Write a valid URL (must be an image link)");
    valid = false;
  } else clearError(productURLImage);

  return valid;
}

// ================== Calculate ==================
function calculateValues() {
  let price = parseFloat(productPrice.value) || 0;
  let tax = parseFloat(productTax.value) || 0;
  let profit = parseFloat(productProfit.value) || 0;
  let discount = parseFloat(productDiscount.value) || 0;

  let saleCostBefore = price + (price * tax / 100) + profit;
  let saleCostAfter = discount > 0 ? saleCostBefore - (saleCostBefore * discount / 100) : saleCostBefore;
  productSaleCost.value = saleCostAfter.toFixed(2);

  let netProfit = profit;
  if (discount > 0) {
    let discountValue = saleCostBefore * (discount / 100);
    let profitRatio = profit / saleCostBefore;
    let lossFromProfit = discountValue * profitRatio;
    netProfit = profit - lossFromProfit;
  }
  productNetProfit.value = netProfit.toFixed(2);
}
[productPrice, productTax, productProfit, productDiscount].forEach(input => {
  input.addEventListener('input', calculateValues);
});

// ================== Reset Inputs ==================
function resetInputs() {
  document.querySelectorAll('.inputSection').forEach(input => input.value = '');
  document.querySelectorAll('.error-message').forEach(e => e.textContent = "");
}
resetBtn.addEventListener('click', resetInputs);

// ================== Render Table ==================
function renderTable() {
  tableBody.innerHTML = '';
  products.forEach((product, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${product.name}</td>
      <td>${product.category}</td>
      <td>
        <i class="fas fa-pen" style="cursor:pointer; margin:0 5px;" onclick="editProduct(${index})"></i>
        <i class="fas fa-eye" style="cursor:pointer; margin:0 5px;" onclick="showProduct(${index})"></i>
        <i class="fas fa-trash" style="cursor:pointer; margin:0 5px;" onclick="deleteProduct(${index})"></i>
      </td>
    `;
    tableBody.appendChild(row);
  });
  toggleRemoveAllBtn();
}

// ================== Add / Update Product ==================
addBtn.addEventListener('click', () => {
  if (!validateInputs()) {
    return;
  }

  const product = {
    name: productName.value,
    category: productCategory.value,
    price: productPrice.value,
    tax: productTax.value,
    profit: productProfit.value,
    discount: productDiscount.value,
    saleCost: productSaleCost.value,
    netProfit: productNetProfit.value,
    image: productURLImage.value,
    quantity: parseInt(productQuantity.value) || 1
  };

  if (editingIndex !== null) {
    products[editingIndex] = product;
    editingIndex = null;
    addBtn.textContent = 'Add Product';
  } else {
    for (let i = 0; i < product.quantity; i++) {
      products.push({ ...product });
    }
  }

  renderTable();
  resetInputs();
});

// ================== Edit Product ==================
window.editProduct = function(index) {
  const product = products[index];
  productName.value = product.name;
  productCategory.value = product.category;
  productPrice.value = product.price;
  productTax.value = product.tax;
  productProfit.value = product.profit;
  productDiscount.value = product.discount;
  productSaleCost.value = product.saleCost;
  productNetProfit.value = product.netProfit;
  productURLImage.value = product.image;
  productQuantity.value = product.quantity;

  editingIndex = index;
  addBtn.textContent = 'Update Product';
};

// ================== Delete Product ==================
window.deleteProduct = function(index) {
  products.splice(index, 1);
  renderTable();
};

// ================== Remove All ==================
function toggleRemoveAllBtn() {
  let removeAllBtn = document.getElementById('RemoveAll');
  if (products.length > 0) {
    if (!removeAllBtn) {
      removeAllBtn = document.createElement('button');
      removeAllBtn.id = 'RemoveAll';
      removeAllBtn.textContent = 'Remove All';
      removeAllBtn.style.cssText = `
        display:block; width:100%; margin:10px auto; padding:10px;
        font-weight:bold; background:#800020; color:white;
        border:none; border-radius:10px; cursor:pointer;
      `;
      removeAllBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to delete all products?")) {
          products = [];
          renderTable();
        }
      });
      tableContainer.insertBefore(removeAllBtn, tableContainer.firstChild);
    }
  } else {
    if (removeAllBtn) removeAllBtn.remove();
  }
}

// ================== Show Product ==================
window.showProduct = function(index) {
  const product = products[index];
  let modal = document.createElement('div');
  modal.style.cssText = `
    position:fixed; top:0; left:0; right:0; bottom:0; color:#800020;
    background:rgba(0,0,0,0.6); display:flex;
    justify-content:center; align-items:center; z-index:1000;
  `;
  modal.innerHTML = `
    <div style="background:white; padding:20px; border-radius:15px; width:400px; text-align:center; position:relative;">
      <span style="position:absolute; top:10px; right:15px; cursor:pointer; font-weight:bold; font-size:20px;" onclick="this.closest('div').parentElement.remove()">×</span>
      <h2 style="color:#800020">${product.name}</h2>
      <img src="${product.image}" alt="Product Image" style="max-width:100%; border-radius:10px; margin:10px 0;">
      <p><strong>Category:</strong> ${product.category}</p>
      <p><strong>Price:</strong> ${product.price}</p>
      <p><strong>Tax:</strong> ${product.tax}%</p>
      <p><strong>Profit:</strong> ${product.profit}</p>
      <p><strong>Discount:</strong> ${product.discount}%</p>
      <p><strong>Sale Cost:</strong> ${product.saleCost}</p>
      <p><strong>Net Profit:</strong> ${product.netProfit}</p>
    </div>
  `;
  document.body.appendChild(modal);
};
