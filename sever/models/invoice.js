// server/models/Invoice.js
const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const InvoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    client: {
      name: { type: String, required: true, trim: true },
      email: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    items: { type: [ItemSchema], validate: v => v.length > 0 },
    taxRate: { type: Number, default: 0 }, // e.g., 0.18 for 18%
    notes: { type: String, trim: true },

    // Derived values (computed server-side)
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },

    // For future search/filter
    status: { type: String, enum: ["draft", "sent", "paid"], default: "draft" },
  },
  { timestamps: true }
);

// Helper to calculate totals safely
function calculateTotals(doc) {
  const subtotal = doc.items.reduce(
    (sum, it) => sum + it.quantity * it.unitPrice,
    0
  );
  const taxAmount = +(subtotal * (doc.taxRate || 0)).toFixed(2);
  const grandTotal = +(subtotal + taxAmount).toFixed(2);
  doc.subtotal = +subtotal.toFixed(2);
  doc.taxAmount = taxAmount;
  doc.grandTotal = grandTotal;
}

InvoiceSchema.pre("validate", function (next) {
  // auto-generate invoiceNumber if not provided (simple, human-friendly)
  if (!this.invoiceNumber) {
    const short = Math.random().toString(36).slice(2, 8).toUpperCase();
    this.invoiceNumber = `INV-${short}`;
  }
  next();
});

InvoiceSchema.pre("save", function (next) {
  calculateTotals(this);
  next();
});

module.exports = mongoose.model("Invoice", InvoiceSchema);
