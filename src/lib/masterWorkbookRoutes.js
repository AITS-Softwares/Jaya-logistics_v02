import { GET as get_groups, POST as post_groups } from '@/app/api/groupscreate/route';
import { GET as get_itemGroups, POST as post_itemGroups } from '@/app/api/itemGroups/route';
import { GET as get_accountHead, POST as post_accountHead } from '@/app/api/account-head/route';
import { GET as get_bankHead, POST as post_bankHead } from '@/app/api/bank-head/route';
import { GET as get_customers, POST as post_customers } from '@/app/api/customers/route';
import { GET as get_suppliers, POST as post_suppliers } from '@/app/api/suppliers/route';
import { GET as get_items, POST as post_items } from '@/app/api/items/route';
import { GET as get_warehouse, POST as post_warehouse } from '@/app/api/warehouse/route';
import { GET as get_subcompanies, POST as post_subcompanies } from '@/app/api/subcompanies/route';
import { GET as get_emailTemplates, POST as post_emailTemplates } from '@/app/api/email-templates/route';
import { GET as get_branches, POST as post_branches } from '@/app/api/branches/route';
import { GET as get_locations, POST as post_locations } from '@/app/api/locations/route';
import { GET as get_packageTypes, POST as post_packageTypes } from '@/app/api/pkg-types/route';
import { GET as get_vehicles, POST as post_vehicles } from '@/app/api/vehicles/route';
import { GET as get_owners, POST as post_owners } from '@/app/api/owners/route';
import { GET as get_plants, POST as post_plants } from '@/app/api/plants/route';
import { GET as get_rates, POST as post_rates } from '@/app/api/rate-master/route';
import { GET as get_uoms, POST as post_uoms } from '@/app/api/uoms/route';
import { GET as get_skuSizes, POST as post_skuSizes } from '@/app/api/sku-sizes/route';
import { GET as get_purchaseTypes, POST as post_purchaseTypes } from '@/app/api/purchase-type/route';
import { GET as get_detention, POST as post_detention } from '@/app/api/detention-rules/route';
import { GET as get_countries, POST as post_countries } from '@/app/api/countries/route';
import { GET as get_states, POST as post_states } from '@/app/api/states/route';

export const masterWorkbookRoutes = {
  'groupscreate': { GET: get_groups, POST: post_groups },
  'itemGroups': { GET: get_itemGroups, POST: post_itemGroups },
  'account-head': { GET: get_accountHead, POST: post_accountHead },
  'bank-head': { GET: get_bankHead, POST: post_bankHead },
  'customers': { GET: get_customers, POST: post_customers },
  'suppliers': { GET: get_suppliers, POST: post_suppliers },
  'items': { GET: get_items, POST: post_items },
  'warehouse': { GET: get_warehouse, POST: post_warehouse },
  'subcompanies': { GET: get_subcompanies, POST: post_subcompanies },
  'email-templates': { GET: get_emailTemplates, POST: post_emailTemplates },
  'branches': { GET: get_branches, POST: post_branches },
  'locations': { GET: get_locations, POST: post_locations },
  'pkg-types': { GET: get_packageTypes, POST: post_packageTypes },
  'vehicles': { GET: get_vehicles, POST: post_vehicles },
  'owners': { GET: get_owners, POST: post_owners },
  'plants': { GET: get_plants, POST: post_plants },
  'rate-master': { GET: get_rates, POST: post_rates },
  'uoms': { GET: get_uoms, POST: post_uoms },
  'sku-sizes': { GET: get_skuSizes, POST: post_skuSizes },
  'purchase-type': { GET: get_purchaseTypes, POST: post_purchaseTypes },
  'detention-rules': { GET: get_detention, POST: post_detention },
  'countries': { GET: get_countries, POST: post_countries },
  'states': { GET: get_states, POST: post_states },
};
