import { NextResponse } from "next/server";
import { addDropdownValidations } from "@/lib/excelDropdowns.mjs";
import * as XLSX from "xlsx";
import dbConnect from "@/lib/db";
import Customer from "@/models/CustomerModel";
import ItemGroup from "@/models/ItemGroupModels";
import UOM from "@/app/api/uoms/schema";
import { validateMasterDataRequest } from "@/lib/masterDataPermission";

const ITEM_TYPES = ["Product", "Service", "Raw Material"];

export async function GET(req) {
  await dbConnect();
  const { user, error, status } = await validateMasterDataRequest(req, "view", "Items");
  if (error) return NextResponse.json({ success: false, message: error }, { status });

  const [groups, customers, uoms] = await Promise.all([
    ItemGroup.find({ companyId: user.companyId }).sort({ name: 1 }).lean(),
    Customer.find({ companyId: user.companyId }).select("customerName customerCode").sort({ customerName: 1 }).lean(),
    UOM.find({ companyId: user.companyId, isActive: true }).select("name").sort({ name: 1 }).lean(),
  ]);
  const subgroups = [...new Set(groups.flatMap((group) => group.subgroups || []).map((name) => String(name).trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const options = [
    { column: "I", values: groups.map((group) => group.name), target: "B2:B1000" },
    { column: "J", values: subgroups, target: "C2:C1000" },
    { column: "K", values: customers.map((customer) => `${customer.customerName}${customer.customerCode ? ` (${customer.customerCode})` : ""}`), target: "D2:D1000" },
    { column: "L", values: ITEM_TYPES, target: "F2:F1000" },
    { column: "M", values: uoms.map((uom) => uom.name), target: "G2:G1000" },
  ];
  const workbook = XLSX.utils.book_new();
  const rows = [[
    "Item Name",
    "Item Group",
    "Subgroup",
    "Customer",
    "HSN/SAC",
    "Item Type",
    "Unit Of Measure",
    "Description",
    ...options.map(() => ""),
  ]];
  const maxOptions = Math.max(0, ...options.map((option) => option.values.length));
  for (let index = 0; index < maxOptions; index++) {
    rows.push(["", "", "", "", "", "", "", "", ...options.map((option) => option.values[index] || "")]);
  }
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!autofilter"] = { ref: "A1:H1" };
  sheet["!cols"] = Array.from({ length: 13 }, (_, index) => ({ wch: 18, hidden: index >= 8 }));
  XLSX.utils.book_append_sheet(workbook, sheet, "Items");

  const validations = options
    .filter((option) => option.values.length)
    .map((option) => ({ target: option.target, formula: `$${option.column}$2:$${option.column}$${option.values.length + 1}` }));
  const file = addDropdownValidations(XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }), new Map([[1, validations]]), { strict: true });
  return new NextResponse(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=item_bulk_upload_template.xlsx",
    },
  });
}
