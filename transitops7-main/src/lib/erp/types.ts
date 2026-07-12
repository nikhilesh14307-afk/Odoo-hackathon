export type Role =
  | "Admin"
  | "Fleet Manager"
  | "Driver"
  | "Safety Officer"
  | "Financial Analyst";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  password: string;
  avatar?: string;
}

export type VehicleStatus = "Available" | "On Trip" | "In Shop" | "Retired";

export interface Vehicle {
  id: string;
  name: string;
  model: string;
  regNumber: string;
  type: string;
  maxLoad: number;
  odometer: number;
  acquisitionCost: number;
  purchaseDate: string;
  region: string;
  status: VehicleStatus;
}

export type DriverStatus = "Available" | "On Trip" | "Off Duty" | "Suspended";

export interface Driver {
  id: string;
  name: string;
  employeeId: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiry: string;
  phone: string;
  email: string;
  address: string;
  safetyScore: number;
  joiningDate: string;
  status: DriverStatus;
}

export type TripStatus = "Draft" | "Dispatched" | "Completed" | "Cancelled";

export interface Trip {
  id: string;
  tripNumber: string;
  source: string;
  destination: string;
  vehicleId: string;
  driverId: string;
  cargo: string;
  cargoWeight: number;
  plannedDistance: number;
  estimatedRevenue: number;
  dispatchDate: string;
  expectedArrival: string;
  status: TripStatus;
  finalOdometer?: number;
  actualDistance?: number;
  fuelConsumed?: number;
  tripRevenue?: number;
  createdAt: string;
  dispatchedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

export type MaintenanceStatus = "Open" | "In Progress" | "Completed";

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  type: string;
  description: string;
  startDate: string;
  endDate?: string;
  cost: number;
  technician: string;
  status: MaintenanceStatus;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  tripId?: string;
  date: string;
  quantity: number;
  cost: number;
  station: string;
  odometer: number;
  distance: number;
  efficiency: number;
}

export type ExpenseType =
  | "Fuel"
  | "Maintenance"
  | "Toll"
  | "Parking"
  | "Insurance"
  | "Miscellaneous";

export interface Expense {
  id: string;
  vehicleId?: string;
  tripId?: string;
  type: ExpenseType;
  amount: number;
  date: string;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  date: string;
  read: boolean;
}

export interface Settings {
  companyName: string;
  regions: string[];
  vehicleTypes: string[];
  expenseCategories: string[];
  licenseCategories: string[];
}
