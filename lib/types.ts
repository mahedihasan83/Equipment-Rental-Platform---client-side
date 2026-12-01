export type Role = "customer" | "owner" | "admin"

export type RentalType = "daily" | "weekly" | "monthly"

export type EquipmentStatus = "pending" | "approved" | "rejected"

export type PaymentStatus = "unpaid" | "paid" | "refunded"

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "ongoing"
  | "completed"
  | "cancelled"

export interface UserSummary {
  _id: string
  name: string
  email: string
  photoURL?: string
  role: Role
  phone?: string
  address?: string
  createdAt?: string
}

export interface User extends UserSummary {
  bio?: string
  joinedAt?: string
}

export interface EquipmentOwner {
  _id: string
  name: string
  email: string
  photoURL?: string
  phone?: string
  location?: string
  createdAt?: string
}

export interface Equipment {
  _id: string
  name: string
  description: string
  category: string
  location: string
  price: number
  rentalType: RentalType
  quantity: number
  availableQuantity: number
  condition: "new" | "excellent" | "good" | "fair"
  brand: string
  model: string
  image: string
  terms: string
  status: EquipmentStatus
  featured?: boolean
  rating?: number
  reviewCount?: number
  owner: EquipmentOwner
  createdAt: string
  updatedAt?: string
}

export interface BookingEquipment
  extends Pick<
    Equipment,
    | "_id"
    | "name"
    | "image"
    | "category"
    | "price"
    | "rentalType"
    | "location"
  > {}

export interface Booking {
  _id: string
  customer: EquipmentOwner
  owner: EquipmentOwner
  equipment: BookingEquipment
  startDate: string
  endDate: string
  quantity: number
  units: number
  unitPrice: number
  subtotal: number
  serviceFee: number
  totalAmount: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
  paymentStatus: PaymentStatus
  bookingStatus: BookingStatus
  transactionId?: string
  paidAt?: string
  createdAt: string
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  pages: number
  limit: number
}

export interface EquipmentQuery {
  search?: string
  category?: string
  rentalType?: string
  minPrice?: number
  maxPrice?: number
  availability?: "available" | "unavailable" | ""
  sort?: string
  page?: number
  limit?: number
  status?: string
}

export interface CreateEquipmentInput {
  name: string
  description: string
  category: string
  location: string
  price: number
  rentalType: RentalType
  quantity: number
  condition: Equipment["condition"]
  brand: string
  model: string
  image: string
  terms: string
}

export interface CreateBookingInput {
  equipmentId: string
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
}

export interface ProfileInput {
  name: string
  photoURL?: string
  phone?: string
  address?: string
}

export interface AdminAnalytics {
  totals: {
    users: number
    customers: number
    owners: number
    equipment: number
    pendingEquipment: number
    bookings: number
    activeRentals: number
    completedRentals: number
    revenue: number
  }
  monthly: { month: string; bookings: number; revenue: number }[]
  categories: { name: string; count: number }[]
  bookingStatus: { name: string; value: number }[]
}

export interface OwnerAnalytics {
  totals: {
    equipment: number
    approvedEquipment: number
    pendingEquipment: number
    bookings: number
    activeRentals: number
    completedRentals: number
    earnings: number
  }
  monthly: { month: string; bookings: number; earnings: number }[]
  topEquipment: { name: string; rentals: number; earnings: number }[]
  bookingStatus: { name: string; value: number }[]
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  photoURL?: string
  role?: Role
}
