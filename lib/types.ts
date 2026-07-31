export type PetType = "dog" | "cat" | "rabbit" | "bird" | "fish" | "reptile" | "other";
export type Gender = "male" | "female" | "unknown";
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "payment_failed"
  /** Only when every dollar has gone back. A partial refund leaves the order "delivered". */
  | "refunded";
export type PaymentGateway = "stripe" | "razorpay" | "cod";

export type Carrier = "ups" | "fedex" | "usps" | "dhl" | "bluedart" | "delhivery" | "other";
export type ReturnStatus = "requested" | "approved" | "rejected" | "refunded";
export type ReturnReason =
  | "damaged"
  | "wrong_item"
  | "not_as_described"
  | "no_longer_needed"
  | "arrived_late"
  | "other";

/** The catalogue carries two lines of business: pet supplies and plants. */
export type ProductKind = "pet" | "plant";
export type PlantType =
  | "indoor"
  | "outdoor"
  | "succulent"
  | "flowering"
  | "herb"
  | "aquatic"
  | "bonsai"
  | "seed"
  | "supply";
export type LightNeed = "low" | "medium" | "bright_indirect" | "full_sun";
export type WaterNeed = "low" | "medium" | "high";
export type CareLevel = "easy" | "moderate" | "expert";

/** Present only on products whose `product_kind` is "plant". */
export type PlantDetails = {
  plant_type: PlantType;
  light_needs: LightNeed;
  water_needs: WaterNeed;
  care_level: CareLevel;
  mature_height_cm: number;
  pot_included: boolean;
  botanical_name: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  kind: ProductKind;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  category_name: string;
  product_kind: ProductKind;
  suitable_pet_types: PetType[];
  plant: PlantDetails | null;
  brand: string;
  price: number;
  /** The "was" price. 0 when the product isn't on sale. */
  compare_at_price: number;
  /** Server-computed so every surface rounds the saving identically. */
  discount_percent: number;
  on_sale: boolean;
  images: string[];
  stock: number;
  rating: number;
  rating_count: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  is_admin: boolean;
  is_active: boolean;
};

export type Address = {
  id: string;
  label: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  is_default: boolean;
};

export type Pet = {
  id: string;
  owner_id: string;
  name: string;
  pet_type: PetType;
  breed: string;
  age_years: number;
  weight_kg: number;
  gender: Gender;
  special_requirements: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Cart = {
  items: CartItem[];
  subtotal: number;
};

export type Wishlist = {
  items: Product[];
};

/** One pick plus the signal that earned it — the storefront shows the reason. */
export type RecommendedItem = {
  product: Product;
  reason: string;
};

export type Recommendation = {
  pet_types: PetType[];
  pet_names: string[];
  items: RecommendedItem[];
  personalized: boolean;
};

export type Review = {
  id: string;
  product_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  /** The reviewer had an order containing this product delivered to them. */
  verified_purchase: boolean;
  created_at: string;
};

/** Why the review form is or isn't offered — answered for signed-out visitors too. */
export type ReviewEligibility = {
  can_review: boolean;
  reason: string;
  verified_purchase: boolean;
  has_reviewed: boolean;
};

export type QuestionAnswer = {
  body: string;
  answered_by: string;
  answered_at: string;
};

export type Question = {
  id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  user_id: string;
  user_name: string;
  body: string;
  created_at: string;
  answer: QuestionAnswer | null;
};

export type OrderItem = {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
};

export type ShippingAddress = {
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
};

export type StatusHistoryEntry = {
  status: OrderStatus;
  note: string;
  at: string;
};

export type Shipment = {
  carrier: Carrier;
  carrier_name: string;
  tracking_number: string;
  /** Built server-side from the carrier. Empty for a courier with no tracking page. */
  tracking_url: string;
  estimated_delivery: string;
  shipped_at: string;
};

export type Order = {
  id: string;
  user_id: string;
  items: OrderItem[];
  shipping_address: ShippingAddress;
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  shipping_fee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  status_history: StatusHistoryEntry[];
  can_cancel: boolean;
  /** Null until the parcel is handed to a carrier. */
  shipment: Shipment | null;
  refunded_amount: number;
  can_return: boolean;
  /** Why not, so the page can explain rather than silently hide the button. */
  return_blocked_reason: string;
  created_at: string;
};

export type CarrierOption = { value: Carrier; label: string };

export type ReturnItem = {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  reason: ReturnReason;
};

/** Itemized the same way the customer was charged. */
export type RefundBreakdown = {
  goods: number;
  discount_share: number;
  tax_share: number;
  shipping_refund: number;
  total: number;
};

export type ReturnRequest = {
  id: string;
  user_id: string;
  order_id: string;
  order_ref: string;
  items: ReturnItem[];
  comment: string;
  status: ReturnStatus;
  refund_estimate: number;
  refund_breakdown: RefundBreakdown;
  /** What was actually paid back. 0 until the return reaches "refunded". */
  refund_amount: number;
  refund_method: string;
  refund_reference: string;
  restocked: boolean;
  resolution_note: string;
  resolved_by: string;
  created_at: string;
  updated_at: string;
};

export type ReturnableItem = {
  product_id: string;
  name: string;
  price: number;
  quantity_ordered: number;
  quantity_returnable: number;
};

export type ReturnEligibility = {
  order_id: string;
  can_return: boolean;
  reason: string;
  return_window_ends: string | null;
  items: ReturnableItem[];
};

/** Server-computed cart totals. The frontend never does money maths itself. */
export type OrderQuote = {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping_fee: number;
  tax: number;
  total: number;
  coupon_code: string | null;
  coupon_error: string | null;
  free_shipping_threshold: number;
  amount_to_free_shipping: number;
};

export type DiscountType = "percent" | "fixed";

export type Coupon = {
  id: string;
  code: string;
  description: string;
  discount_type: DiscountType;
  value: number;
  min_subtotal: number;
  max_discount: number;
  usage_limit: number;
  per_user_limit: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  used_count: number;
};

export type CouponPreview = {
  code: string;
  description: string;
  discount: number;
  subtotal: number;
  shipping_fee: number;
  tax: number;
  total: number;
};

export type ProductSuggestion = {
  name: string;
  slug: string;
  price: number;
  image: string;
  product_kind: ProductKind;
};

/** Whether you're on the waiting list for an out-of-stock product, and how many
 * people are on it in total. Answered for signed-out visitors too. */
export type StockAlertStatus = {
  product_id: string;
  subscribed: boolean;
  waiting: number;
};

/** One row of the admin restock queue, ranked by demand rather than by how
 * empty the shelf is. */
export type StockAlertDemand = {
  product_id: string;
  name: string;
  slug: string;
  image: string;
  stock: number;
  waiting: number;
  oldest_request: string;
};

export type RevenuePoint = {
  date: string;
  revenue: number;
};

export type TopProduct = {
  product_id: string;
  name: string;
  units_sold: number;
};

export type AdminStats = {
  /** Gross. Refunds are reported separately so this figure never moves retroactively. */
  total_revenue: number;
  total_refunded: number;
  net_revenue: number;
  total_orders: number;
  total_users: number;
  total_products: number;
  pending_returns: number;
  orders_by_status: Record<string, number>;
  revenue_last_30_days: RevenuePoint[];
  top_products: TopProduct[];
};
