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
  /** Carried on the session so chrome can show a balance without a second call. */
  loyalty_points: number;
  loyalty_tier: LoyaltyTier;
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
  /** Points spent, in money. Comes off after tax and shipping — points are tender. */
  rewards_discount: number;
  redeem_points: number;
  total: number;
  status: OrderStatus;
  status_history: StatusHistoryEntry[];
  /** "subscription" for a repeat delivery, empty for a normal basket. */
  source: string;
  subscription_id: string | null;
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
  rewards_discount: number;
  total: number;
  coupon_code: string | null;
  coupon_error: string | null;
  /** What the server would actually take — a request over the cap is clamped. */
  redeem_points: number;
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

/* ---------------------------------------------------------------------- *
 * Loyalty
 * ---------------------------------------------------------------------- */

export type LoyaltyTier = "bronze" | "silver" | "gold" | "platinum";

export type LoyaltyKind =
  | "earned"
  | "redeemed"
  | "reversed"
  | "refunded"
  | "referral"
  | "adjustment";

/** One movement of the balance. Positive came in, negative went out. */
export type LoyaltyEntry = {
  id: string;
  points: number;
  kind: LoyaltyKind;
  reason: string;
  order_id: string | null;
  created_at: string;
};

export type TierStanding = {
  tier: LoyaltyTier;
  label: string;
  multiplier: number;
  lifetime_points: number;
  /** Null at the top tier — there is nothing left to climb towards. */
  next_tier: LoyaltyTier | null;
  next_tier_label: string | null;
  points_to_next_tier: number;
  progress_percent: number;
};

export type LoyaltySummary = {
  enabled: boolean;
  balance: number;
  balance_value: number;
  standing: TierStanding;
  /** Rate card from the server, so no surface can quote a rate checkout won't honour. */
  points_per_currency: number;
  points_per_redeemed_currency: number;
  min_redemption: number;
  max_redemption_percent: number;
  recent: LoyaltyEntry[];
};

export type RedemptionPreview = {
  balance: number;
  max_points: number;
  max_value: number;
  min_redemption: number;
  eligible: boolean;
  reason: string;
};

/* ---------------------------------------------------------------------- *
 * Referrals
 * ---------------------------------------------------------------------- */

export type ReferralStatus = "pending" | "rewarded" | "void";

export type ReferralInvite = {
  id: string;
  referee_name: string;
  /** Masked server-side — a referrer is owed progress, not a contact list. */
  referee_email: string;
  status: ReferralStatus;
  points_earned: number;
  created_at: string;
  rewarded_at: string | null;
};

export type ReferralSummary = {
  enabled: boolean;
  code: string;
  share_url: string;
  referrer_points: number;
  referee_points: number;
  invited: number;
  pending: number;
  rewarded: number;
  points_earned: number;
  invites: ReferralInvite[];
};

export type ReferralCodeCheck = {
  code: string;
  valid: boolean;
  referrer_name: string;
  referee_points: number;
  reason: string;
};

/* ---------------------------------------------------------------------- *
 * Subscriptions
 * ---------------------------------------------------------------------- */

export type SubscriptionStatus = "active" | "paused" | "cancelled";

export type Subscription = {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  product_image: string;
  /** Today's catalogue price — a running plan follows the shelf, not its signup price. */
  unit_price: number;
  quantity: number;
  interval_days: number;
  discount_percent: number;
  estimated_total: number;
  status: SubscriptionStatus;
  next_delivery_at: string | null;
  shipping_address: ShippingAddress;
  orders_placed: number;
  last_order_id: string | null;
  last_ordered_at: string | null;
  /** Why the last run couldn't deliver. Cleared by the next success. */
  last_error: string;
  in_stock: boolean;
  created_at: string;
};

export type SubscriptionInterval = { days: number; label: string };

export type SubscriptionOffer = {
  enabled: boolean;
  product_id: string;
  discount_percent: number;
  unit_price: number;
  subscription_price: number;
  saving_per_delivery: number;
  min_interval_days: number;
  max_interval_days: number;
  intervals: SubscriptionInterval[];
  subscribed: boolean;
  subscription_id: string | null;
};

export type SubscriptionRun = {
  claimed: number;
  ordered: number;
  skipped: number;
  failed: number;
  paused: number;
  released_stale: number;
  details: string[];
};

export type SubscriptionStats = {
  active: number;
  paused: number;
  cancelled: number;
  due_now: number;
};

/* ---------------------------------------------------------------------- *
 * Support
 * ---------------------------------------------------------------------- */

export type TicketStatus = "open" | "pending" | "resolved" | "closed";
export type TicketCategory = "order" | "delivery" | "refund" | "product" | "account" | "other";
export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type TicketMessage = {
  id: string;
  author_name: string;
  /** Decided server-side from the session — the browser never says who is staff. */
  is_staff: boolean;
  body: string;
  created_at: string;
};

export type Ticket = {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  order_id: string | null;
  assigned_to: string;
  messages: TicketMessage[];
  /** Who owes the next reply: "staff", "customer", or "nobody". */
  awaiting: string;
  customer_unread: boolean;
  created_at: string;
  last_message_at: string;
};

export type TicketSummary = {
  id: string;
  user_id: string;
  user_name: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: string;
  awaiting: string;
  customer_unread: boolean;
  message_count: number;
  preview: string;
  created_at: string;
  last_message_at: string;
};

export type SupportStats = {
  open: number;
  pending: number;
  resolved: number;
  closed: number;
  awaiting_staff: number;
  oldest_waiting: string | null;
};

/* ---------------------------------------------------------------------- *
 * Notifications
 * ---------------------------------------------------------------------- */

export type NotificationKind =
  | "order"
  | "shipment"
  | "return"
  | "refund"
  | "question"
  | "stock"
  | "reward"
  | "referral"
  | "subscription"
  | "support"
  | "system";

export type Notification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** Frontend path to open. Empty when purely informational. */
  link: string;
  read: boolean;
  created_at: string;
};

/** Feed and badge in one response, so they can never disagree. */
export type NotificationFeed = {
  items: Notification[];
  unread: number;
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
