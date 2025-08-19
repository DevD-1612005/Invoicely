document.addEventListener('DOMContentLoaded', () => {
  const itemsContainer = document.getElementById('items');
  const preview = document.getElementById('preview');
  const downloadPdfBtn = document.getElementById('downloadPdfBtn');
  const themeToggle = document.getElementById('themeToggle');
  let itemCount = 0;
  let lastCreatedId = null;
  let uploadedLogo = null;

  // Initial item row
  addItemRow();

  document.getElementById('addItemBtn').addEventListener('click', addItemRow);

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    themeToggle.textContent = document.body.classList.contains('dark') ? '☀️ Light Mode' : '🌙 Dark Mode';
  });

  // Logo upload
  document.getElementById('logoUpload').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        uploadedLogo = e.target.result;
        updatePreview();
      };
      reader.readAsDataURL(file);
    }
  });

  function addItemRow() {
    itemCount++;
    const itemRow = document.createElement('div');
    itemRow.classList.add('item-row');
    itemRow.innerHTML = `
      <input type="text" placeholder="Description" name="desc${itemCount}" required>
      <input type="number" placeholder="Quantity" name="qty${itemCount}" min="1" value="1" required>
      <input type="number" placeholder="Unit Price" name="price${itemCount}" step="0.01" min="0" value="0" required>
    `;
    itemsContainer.appendChild(itemRow);
    itemRow.querySelectorAll('input').forEach(input => input.addEventListener('input', updatePreview));
    updatePreview();
  }

  document.getElementById('invoiceForm').addEventListener('input', updatePreview);

  document.getElementById('invoiceForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const client = {
      name: formData.get('name'),
      email: formData.get('email'),
      address: formData.get('address')
    };

    const items = [];
    for (let i = 1; i <= itemCount; i++) {
      const desc = formData.get(`desc${i}`);
      const qty = parseInt(formData.get(`qty${i}`));
      const price = parseFloat(formData.get(`price${i}`));
      if (desc && qty && price >= 0) {
        items.push({ description: desc, quantity: qty, unitPrice: price });
      }
    }

    const taxRate = parseFloat(formData.get('taxRate')) || 0;
    const notes = formData.get('notes');

    const response = await fetch('http://localhost:5000/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client, items, taxRate, notes })
    });

    const result = await response.json();
    lastCreatedId = result._id;
    downloadPdfBtn.style.display = 'block';
    alert('✅ Invoice Created!');
    updatePreview();
  });

  downloadPdfBtn.addEventListener('click', () => {
    if (lastCreatedId) {
      window.open(`http://localhost:5000/api/invoices/${lastCreatedId}/pdf`, '_blank');
    } else {
      alert('No invoice to download yet!');
    }
  });

  function updatePreview() {
    const formData = new FormData(document.getElementById('invoiceForm'));
    const name = formData.get('name') || 'Client Name';
    const email = formData.get('email') || 'email@example.com';
    const address = formData.get('address') || 'Address';
    const taxRate = parseFloat(formData.get('taxRate')) || 0;
    const notes = formData.get('notes') || '';

    let subtotal = 0;
    let itemsHTML = '';

    for (let i = 1; i <= itemCount; i++) {
      const desc = formData.get(`desc${i}`) || '';
      const qty = parseInt(formData.get(`qty${i}`)) || 0;
      const price = parseFloat(formData.get(`price${i}`)) || 0;
      const total = qty * price;
      subtotal += total;

      if (desc) {
        itemsHTML += `
          <tr>
            <td>${desc}</td>
            <td>${qty}</td>
            <td>₹${price.toFixed(2)}</td>
            <td>₹${total.toFixed(2)}</td>
          </tr>
        `;
      }
    }

    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    preview.innerHTML = `
      <div class="invoice-preview">
        <div class="invoice-header">
          <div style="display:flex; align-items:center; gap:10px;">
            ${uploadedLogo ? `<img src="${uploadedLogo}" alt="Logo">` : ''}
            <h1>Invoicely</h1>
          </div>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        <div class="invoice-details">
          <p><strong>Billed To:</strong></p>
          <p>${name}</p>
          <p>${email}</p>
          <p>${address}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML || '<tr><td colspan="4"><em>No items yet</em></td></tr>'}
          </tbody>
        </table>
        <div class="invoice-summary">
          <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
          <p>Tax (${(taxRate*100).toFixed(0)}%): ₹${taxAmount.toFixed(2)}</p>
          <h3>Grand Total: ₹${grandTotal.toFixed(2)}</h3>
        </div>
        ${notes ? `<div class="invoice-notes"><p><strong>Notes:</strong> ${notes}</p></div>` : ''}
      </div>
    `;
  }
});
