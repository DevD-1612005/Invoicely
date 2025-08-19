// server/controllers/invoiceController.js
const PDFDocument = require("pdfkit");
const Invoice = require("../models/Invoice");

/**
 * Create a new invoice
 * Body shape:
 * {
 *   client: { name, email?, address? },
 *   issueDate?, dueDate?,
 *   items: [{ description, quantity, unitPrice }, ...],
 *   taxRate?: 0.18,
 *   notes?: "Thanks!"
 * }
 */
exports.createInvoice = async (req, res) => {
  try {
    const payload = req.body;

    // Minimal guards
    if (!payload?.client?.name) {
      return res.status(400).json({ message: "Client name is required." });
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return res.status(400).json({ message: "At least one item is required." });
    }

    const invoice = new Invoice(payload);
    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    console.error("createInvoice error:", err);
    res.status(500).json({ message: "Failed to create invoice." });
  }
};

exports.getInvoices = async (_req, res) => {
  try {
    const data = await Invoice.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    console.error("getInvoices error:", err);
    res.status(500).json({ message: "Failed to fetch invoices." });
  }
};

exports.getInvoiceById = async (req, res) => {
  try {
    const doc = await Invoice.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Invoice not found." });
    res.json(doc);
  } catch (err) {
    console.error("getInvoiceById error:", err);
    res.status(500).json({ message: "Failed to fetch invoice." });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    const deleted = await Invoice.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Invoice not found." });
    res.json({ message: "Invoice deleted.", id: deleted._id });
  } catch (err) {
    console.error("deleteInvoice error:", err);
    res.status(500).json({ message: "Failed to delete invoice." });
  }
};

/**
 * Stream a PDF for a given invoice
 * GET /api/invoices/:id/pdf
 */
exports.streamInvoicePdf = async (req, res) => {
  try {
    const inv = await Invoice.findById(req.params.id);
    if (!inv) return res.status(404).json({ message: "Invoice not found." });

    // Configure response headers for inline display (or use attachment to force download)
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename=${inv.invoiceNumber || "invoice"}.pdf`
    );

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    doc.pipe(res);

    // --- Header ---
    doc
      .fontSize(22)
      .text("INVOICE", { align: "right" })
      .moveDown(0.5);

    // Logo placeholder box (optional)
    doc
      .rect(50, 50, 100, 40)
      .stroke()
      .fontSize(10)
      .text("Your Logo", 60, 63);

    // Invoice meta
    doc
      .fontSize(12)
      .text(`Invoice #: ${inv.invoiceNumber}`, { align: "right" })
      .text(`Issue Date: ${new Date(inv.issueDate).toLocaleDateString()}`, { align: "right" })
      .text(`Due Date: ${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "-"}`, { align: "right" })
      .moveDown(1);

    // --- Bill To ---
    doc
      .fontSize(12)
      .text("Bill To:", 50, 120)
      .font("Helvetica-Bold")
      .text(inv.client.name)
      .font("Helvetica")
      .text(inv.client.email || "")
      .text(inv.client.address || "")
      .moveDown(1);

    // --- Items Table Header ---
    const tableTop = 220;
    const colX = { desc: 50, qty: 330, price: 400, amount: 480 };

    doc
      .font("Helvetica-Bold")
      .text("Description", colX.desc, tableTop)
      .text("Qty", colX.qty, tableTop)
      .text("Unit Price", colX.price, tableTop)
      .text("Amount", colX.amount, tableTop)
      .moveTo(50, tableTop + 15)
      .lineTo(550, tableTop + 15)
      .stroke()
      .font("Helvetica");

    // --- Items Rows ---
    let y = tableTop + 25;
    inv.items.forEach((it) => {
      const amount = it.quantity * it.unitPrice;
      doc
        .text(it.description, colX.desc, y, { width: 260 })
        .text(it.quantity, colX.qty, y)
        .text(it.unitPrice.toFixed(2), colX.price, y)
        .text(amount.toFixed(2), colX.amount, y);
      y += 20;
    });

    // --- Totals ---
    y += 10;
    doc
      .moveTo(350, y)
      .lineTo(550, y)
      .stroke();

    const line = (label, value) => {
      y += 18;
      doc
        .font("Helvetica")
        .text(label, 360, y)
        .text(value.toFixed(2), 520, y, { width: 60, align: "right" });
    };

    line("Subtotal", inv.subtotal);
    line(`Tax (${(inv.taxRate * 100).toFixed(0)}%)`, inv.taxAmount);
    doc.font("Helvetica-Bold");
    line("Total", inv.grandTotal);
    doc.font("Helvetica");

    // Notes
    if (inv.notes) {
      y += 30;
      doc
        .font("Helvetica-Oblique")
        .text("Notes:", 50, y)
        .font("Helvetica")
        .text(inv.notes, 50, y + 15, { width: 480 });
    }

    // Footer
    doc
      .fontSize(10)
      .fillColor("#777")
      .text("Thank you for your business.", 50, 760, { align: "center", width: 500 });

    doc.end();
  } catch (err) {
    console.error("streamInvoicePdf error:", err);
    res.status(500).json({ message: "Failed to generate PDF." });
  }
};
