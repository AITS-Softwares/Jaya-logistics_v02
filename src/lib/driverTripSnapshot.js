import { normalizeDriverMobile } from "@/lib/driverMobileCore.mjs";
import { destinationLabel } from "@/lib/destination.mjs";

const text = (value) => String(value || "").trim();
const join = (values) => [...new Set(values.map(text).filter(Boolean))].join(", ");

export function buildDriverTripSnapshot(loading, lrs = []) {
  const rows = Array.isArray(loading?.orderRows) ? loading.orderRows : [];
  const lrsForLoading = lrs.filter((lr) => text(lr.loadingInfoNo) === text(loading?.vehicleArrivalNo));
  const firstConsignor = lrsForLoading.find((lr) => text(lr?.consignor?.address));
  const pickupAddress = text(firstConsignor?.consignor?.address) || join([rows[0]?.plantName, rows[0]?.fromName || rows[0]?.from]);
  const pickupLabel = text(firstConsignor?.consignor?.name) || text(rows[0]?.plantName) || "Pickup";
  const stops = pickupAddress ? [{ sequence: 1, type: "pickup", label: pickupLabel, address: pickupAddress, city: text(rows[0]?.fromName || rows[0]?.from), pinCode: "" }] : [];

  rows.forEach((row, index) => {
    const rowIds = [row?._id, row?.orderRowId].filter(Boolean).map(String);
    const legacyMatches = lrsForLoading.filter((item) => !item.orderRowId
      && text(item?.header?.orderNo) === text(row?.orderNo)
      && text(item?.header?.to).toLowerCase() === text(row?.toName || row?.to).toLowerCase());
    const lr = lrsForLoading.find((item) => item.orderRowId && rowIds.includes(String(item.orderRowId)))
      || (legacyMatches.length === 1 ? legacyMatches[0] : null);
    const destination = destinationLabel({ ...row, locationRemark: lr?.header?.locationRemark ?? row?.locationRemark }, '');
    const consigneeAddress = text(lr?.consignee?.address);
    stops.push({
      sequence: stops.length + 1,
      type: "drop",
      label: text(lr?.consignee?.name) || text(row?.partyName) || `Drop ${index + 1}`,
      address: consigneeAddress || join([destination, row?.talukaName || row?.taluka, row?.districtName || row?.district, row?.stateName || row?.state, row?.pinCode]),
      city: destination,
      pinCode: text(row?.pinCode),
    });
  });

  return {
    loadingReference: text(loading?.vehicleArrivalNo),
    lrIds: lrsForLoading.map((lr) => lr._id),
    lrNumbers: lrsForLoading.map((lr) => text(lr.lrNo)).filter(Boolean),
    vehicle: { vehicleId: text(loading?.vehicleInfo?.vehicleId), vehicleNo: text(loading?.vehicleInfo?.vehicleNo) },
    driverMobile: normalizeDriverMobile(loading?.vehicleInfo?.driverMobileNo),
    routeSnapshot: { stops, plannedAt: new Date() },
  };
}
