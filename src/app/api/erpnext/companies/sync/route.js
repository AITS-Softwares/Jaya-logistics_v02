import { NextResponse } from "next/server";
import connectDb from "@/lib/db";
import SubCompany from "@/models/SubCompany";
import { validateMasterDataRequest } from "@/lib/masterDataPermission";
import { createFrappeClient, isFrappeConfigured } from "@/lib/frappe-client.mjs";

export const runtime = "nodejs";

const gstinPattern = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[A-Z0-9]$/;
const registrationMethod = "jaya_integration.api.ewaybill_registrations.list_registrations";
const failure = (message, status) => NextResponse.json({ success: false, message }, { status });
const text = value => typeof value === "string" ? value.trim() : "";

async function registrationsFor(client) {
  const rows = await client.call(registrationMethod);
  if (!Array.isArray(rows)) throw new Error("Unexpected ERPNext registration directory response.");
  return rows.map(row => ({
    companyId: text(row?.companyId),
    companyName: text(row?.companyName) || text(row?.companyId),
    gstin: text(row?.gstin).toUpperCase(),
  })).filter(row => row.companyId && gstinPattern.test(row.gstin));
}

async function handle(req, input, save) {
  const auth = await validateMasterDataRequest(req, save ? "edit" : "view", "Sub Companies");
  if (auth.error) return failure(auth.error, auth.status);
  const { user } = auth;
  if (!user.companyId || (user.type !== "company" && !user.roles?.includes("Admin"))) {
    return failure("Only company admins can configure ERPNext e-way bill mappings.", 403);
  }

  const subCompanyId = text(input?.subCompanyId);
  if (!/^[a-f\d]{24}$/i.test(subCompanyId)) return failure("A valid sub-company ID is required.", 400);
  const scope = { _id: subCompanyId, companyId: user.companyId, isOperatingCompany: true, isActive: true };
  await connectDb();
  const subCompany = await SubCompany.findOne(scope).select("+ewaybillErpNextMapping").lean();
  if (!subCompany) return failure("An active operating sub-company was not found.", 404);

  const localGstin = text(subCompany.legalProfile?.gstNumber).toUpperCase();
  const revision = subCompany.updatedAt?.toISOString() ?? null;
  const companyId = text(input?.erpNextCompanyId);
  const gstin = text(input?.gstin).toUpperCase();
  if (save) {
    if (!gstinPattern.test(localGstin)) return failure("Save a valid GSTIN in Billing details first.", 422);
    if (!companyId || gstin !== localGstin) {
      return failure("Select an ERPNext registration with the exact GSTIN in Billing details.", 422);
    }
    if (input.updatedAt !== revision) {
      return failure("This sub-company changed. Reopen the picker and review its current details.", 409);
    }
  }

  if (!isFrappeConfigured()) return failure("ERPNext connection is not configured.", 503);
  let registrations;
  try {
    registrations = await registrationsFor(createFrappeClient());
  } catch {
    return failure("Could not load registrations from ERPNext GST Settings. Check the connection and integration access.", 502);
  }
  if (!save) {
    return NextResponse.json({
      success: true,
      localGstin,
      updatedAt: revision,
      hasValidLocalGstin: gstinPattern.test(localGstin),
      mapping: subCompany.ewaybillErpNextMapping || null,
      registrations,
    }, { headers: { "Cache-Control": "private, no-store" } });
  }

  const selected = registrations.find(row => row.companyId === companyId && row.gstin === gstin);
  if (!selected) return failure("This registration is no longer available in ERPNext GST Settings.", 409);

  const mapping = { ...selected, verifiedAt: new Date(), verifiedBy: String(user.id || user.companyId) };
  const update = await SubCompany.updateOne(
    { ...scope, updatedAt: subCompany.updatedAt ?? null, "legalProfile.gstNumber": subCompany.legalProfile.gstNumber },
    { $set: { ewaybillErpNextMapping: mapping } },
  );
  if (!update.matchedCount) return failure("This sub-company changed. Reopen the picker and try again.", 409);
  return NextResponse.json({ success: true, mapping });
}

export async function GET(req) {
  try {
    return await handle(req, { subCompanyId: new URL(req.url).searchParams.get("subCompanyId") }, false);
  } catch {
    return failure("Could not load the ERPNext company picker.", 500);
  }
}

export async function POST(req) {
  try {
    return await handle(req, await req.json().catch(() => null), true);
  } catch {
    return failure("Could not save the ERPNext e-way bill mapping.", 500);
  }
}
