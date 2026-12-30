// Loaded only when isolated encryption is explicitly enabled. Dynamic imports
// are literal paths so Next.js can resolve aliases and bundle model modules.
// These imports register schemas; they neither connect nor migrate records.
let loading;
export function loadSelectedEncryptionModels() {
  loading ||= Promise.all([
    import('@/models/groupModels'), import('@/models/ItemGroupModels'),
    import('@/models/AccountHead'), import('@/models/BankHead'),
    import('@/models/CustomerModel'), import('@/models/SupplierModels'),
    import('@/models/ItemModels'), import('@/models/warehouseModels'), import('@/models/SubCompany'),
    import('@/models/emailMaster/EmailTemplate'), import('@/models/emailMaster/emailMaster'),
    import('@/app/api/branches/schema'), import('@/app/api/locations/schema'),
    import('@/app/api/pkg-types/schema'), import('@/app/api/vehicles/Vehicle'), import('@/app/api/owners/Owner'),
    import('@/app/api/plants/schema'), import('@/app/api/rate-master/schema'), import('@/app/api/rate-master/history-schema'),
    import('@/app/api/detention-rules/DetentionRule'), import('@/app/api/uoms/schema'),
    import('@/app/api/sku-sizes/schema'), import('@/app/api/purchase-type/schema'), import('@/app/api/payment-terms/schema'),
    import('@/app/api/order-panel/OrderPanel'), import('@/app/api/pdi-panel/PdiPanel'),
    import('@/app/api/vehicle-negotiation/VehicleNegotiation'), import('@/app/api/pricing-panel/PricingPanel'),
    import('@/app/api/loading-panel/LoadingPanel'), import('@/app/api/purchase-panel/PurchasePanel'),
    import('@/app/api/consignment-note/ConsignmentNote'), import('@/app/api/Advance-Payment/AdvancePayment'),
    import('@/app/api/pod-panel/POD'), import('@/app/api/balance-payment/BalancePayment'), import('@/models/SavedReport'),
    import('@/models/PurchaseQuotationModel'), import('@/models/PurchaseOrder'), import('@/models/grnModels'),
    import('@/models/InvoiceModel'), import('@/models/DebitNoteModel'), import('@/app/api/tracking/GeocodeCache'),
    import('@/models/DriverProfile'), import('@/models/DriverDevice'), import('@/models/DriverMobileSession'),
    import('@/models/DriverTrip'), import('@/models/TripEvent'), import('@/models/TrackingSession'),
    import('@/models/LocationPoint'), import('@/models/StopEpisode'), import('@/models/ReapprovalAudit'),
    import('@/models/project/NotificationModel'), import('@/models/PushSubscription'), import('@/models/MobileOperationalAlert'),
    import('@/models/ErpNextIntegrationOutbox'), import('@/models/ErpNextSyncLog'),
    import('@/models/ErpNextInboundEvent'), import('@/models/ErpNextIntegrationMapping'),
  ]).catch(error => { loading = undefined; throw error; });
  return loading;
}
