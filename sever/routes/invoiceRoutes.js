// server/routes/invoiceRoutes.js
const express = require("express");
const {
  createInvoice,
  getInvoices,
  getInvoiceById,
  deleteInvoice,
  streamInvoicePdf,
} = require("../controllers/invoiceController");

const router = express.Router();

// Create + List
router.post("/", createInvoice);
router.get("/", getInvoices);

// Single invoice ops
router.get("/:id", getInvoiceById);
router.delete("/:id", deleteInvoice);

// PDF stream
router.get("/:id/pdf", streamInvoicePdf);

module.exports = router;
