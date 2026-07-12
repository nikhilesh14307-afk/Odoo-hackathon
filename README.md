import type {
  User,
  Vehicle,
  Driver,
  Trip,
  MaintenanceLog,
  FuelLog,
  Expense,
  AppNotification,
  Settings,
} from "./types";

export const seedUsers: User[] = [
  { id: "u1", name: "Alex Morgan", email: "admin@transitops.com", phone: "+1 202 555 0101", role: "Admin", password: "password" },
  { id: "u2", name: "Priya Sharma", email: "manager@transitops.com", phone: "+1 202 555 0102", role: "Fleet Manager", password: "password" },
  { id: "u3", name: "Diego Torres", email: "driver@transitops.com", phone: "+1 202 555 0103", role: "Driver", password: "password" },
  { id: "u4", name: "Sara Lee", email: "safety@transitops.com", phone: "+1 202 555 0104", role: "Safety Officer", password: "password" },
  { id: "u5", name: "Omar Farouk", email: "finance@transitops.com", phone: "+1 202 555 0105", role: "Financial Analyst", password: "password" },
];

export const seedVehicles: Vehicle[] = [
  { id: "v1", name: "Titan 01", model: "Volvo FH16", regNumber: "TX-1001", type: "Heavy Truck", maxLoad: 25000, odometer: 145000, acquisitionCost: 145000, purchaseDate: "2021-03-14", region: "North", status: "Available" },
  { id: "v2", name: "Cargo 02", model: "Scania R500", regNumber: "TX-1002", type: "Heavy Truck", maxLoad: 22000, odometer: 210000, acquisitionCost: 138000, purchaseDate: "2020-06-01", region: "South", status: "On Trip" },
  { id: "v3", name: "Runner 03", model: "Ford Transit", regNumber: "TX-1003", type: "Van", maxLoad: 3500, odometer: 89000, acquisitionCost: 42000, purchaseDate: "2022-01-20", region: "East", status: "Available" },
  { id: "v4", name: "Hauler 04", model: "MAN TGX", regNumber: "TX-1004", type: "Heavy Truck", maxLoad: 24000, odometer: 178000, acquisitionCost: 141000, purchaseDate: "2019-11-11", region: "West", status: "In Shop" },
  { id: "v5", name: "Swift 05", model: "Mercedes Sprinter", regNumber: "TX-1005", type: "Van", maxLoad: 3000, odometer: 65000, acquisitionCost: 46000, purchaseDate: "2022-08-05", region: "North", status: "Available" },
  { id: "v6", name: "Rusty 06", model: "Iveco Daily", regNumber: "TX-1006", type: "Van", maxLoad: 2800, odometer: 320000, acquisitionCost: 38000, purchaseDate: "2016-02-10", region: "South", status: "Retired" },
  { id: "v7", name: "Bolt 07", model: "DAF XF", regNumber: "TX-1007", type: "Medium Truck", maxLoad: 12000, odometer: 98000, acquisitionCost: 92000, purchaseDate: "2021-09-30", region: "East", status: "On Trip" },
  { id: "v8", name: "Pioneer 08", model: "Renault T", regNumber: "TX-1008", type: "Medium Truck", maxLoad: 11000, odometer: 54000, acquisitionCost: 89000, purchaseDate: "2023-04-18", region: "West", status: "Available" },
];

export const seedDrivers: Driver[] = [
  { id: "d1", name: "Diego Torres", employeeId: "EMP-201", licenseNumber: "DL-88231", licenseCategory: "Class A", licenseExpiry: "2026-12-01", phone: "+1 202 555 0103", email: "driver@transitops.com", address: "12 Elm St, Denver", safetyScore: 92, joiningDate: "2020-05-01", status: "On Trip" },
  { id: "d2", name: "Maria Gomez", employeeId: "EMP-202", licenseNumber: "DL-88232", licenseCategory: "Class A", licenseExpiry: "2025-08-15", phone: "+1 202 555 0106", email: "maria@transitops.com", address: "44 Oak Ave, Austin", safetyScore: 88, joiningDate: "2019-03-12", status: "Available" },
  { id: "d3", name: "Tom Becker", employeeId: "EMP-203", licenseNumber: "DL-88233", licenseCategory: "Class B", licenseExpiry: "2024-02-01", phone: "+1 202 555 0107", email: "tom@transitops.com", address: "9 Pine Rd, Seattle", safetyScore: 74, joiningDate: "2021-07-22", status: "Available" },
  { id: "d4", name: "Nina Patel", employeeId: "EMP-204", licenseNumber: "DL-88234", licenseCategory: "Class A", licenseExpiry: "2027-05-20", phone: "+1 202 555 0108", email: "nina@transitops.com", address: "77 Birch Ln, Miami", safetyScore: 95, joiningDate: "2022-11-03", status: "On Trip" },
  { id: "d5", name: "Carl White", employeeId: "EMP-205", licenseNumber: "DL-88235", licenseCategory: "Class C", licenseExpiry: "2026-03-10", phone: "+1 202 555 0109", email: "carl@transitops.com", address: "3 Cedar Ct, Boston", safetyScore: 61, joiningDate: "2018-01-15", status: "Suspended" },
  { id: "d6", name: "Aisha Khan", employeeId: "EMP-206", licenseNumber: "DL-88236", licenseCategory: "Class B", licenseExpiry: "2025-11-30", phone: "+1 202 555 0110", email: "aisha@transitops.com", address: "21 Maple Dr, Chicago", safetyScore: 90, joiningDate: "2023-02-28", status: "Available" },
  { id: "d7", name: "Luis Ramos", employeeId: "EMP-207", licenseNumber: "DL-88237", licenseCategory: "Class A", licenseExpiry: "2026-07-19", phone: "+1 202 555 0111", email: "luis@transitops.com", address: "8 Spruce St, Phoenix", safetyScore: 83, joiningDate: "2020-09-09", status: "Off Duty" },
];

export const seedTrips: Trip[] = [
  { id: "t1", tripNumber: "TRP-1001", source: "Denver", destination: "Austin", vehicleId: "v2", driverId: "d1", cargo: "Electronics", cargoWeight: 18000, plannedDistance: 1400, estimatedRevenue: 8200, dispatchDate: "2026-07-08", expectedArrival: "2026-07-10", status: "Dispatched", createdAt: "2026-07-07", dispatchedAt: "2026-07-08" },
  { id: "t2", tripNumber: "TRP-1002", source: "Miami", destination: "Atlanta", vehicleId: "v7", driverId: "d4", cargo: "Furniture", cargoWeight: 9000, plannedDistance: 660, estimatedRevenue: 4100, dispatchDate: "2026-07-09", expectedArrival: "2026-07-10", status: "Dispatched", createdAt: "2026-07-08", dispatchedAt: "2026-07-09" },
  { id: "t3", tripNumber: "TRP-1003", source: "Seattle", destination: "Portland", vehicleId: "v3", driverId: "d2", cargo: "Groceries", cargoWeight: 2800, plannedDistance: 280, estimatedRevenue: 1600, dispatchDate: "2026-06-20", expectedArrival: "2026-06-21", status: "Completed", createdAt: "2026-06-19", dispatchedAt: "2026-06-20", completedAt: "2026-06-21", finalOdometer: 89000, actualDistance: 290, fuelConsumed: 42, tripRevenue: 1700 },
  { id: "t4", tripNumber: "TRP-1004", source: "Chicago", destination: "Detroit", vehicleId: "v8", driverId: "d6", cargo: "Auto Parts", cargoWeight: 8500, plannedDistance: 460, estimatedRevenue: 2900, dispatchDate: "2026-07-15", expectedArrival: "2026-07-16", status: "Draft", createdAt: "2026-07-11" },
  { id: "t5", tripNumber: "TRP-1005", source: "Boston", destination: "New York", vehicleId: "v1", driverId: "d7", cargo: "Textiles", cargoWeight: 15000, plannedDistance: 350, estimatedRevenue: 2400, dispatchDate: "2026-06-28", expectedArrival: "2026-06-29", status: "Completed", createdAt: "2026-06-27", dispatchedAt: "2026-06-28", completedAt: "2026-06-29", finalOdometer: 145000, actualDistance: 360, fuelConsumed: 88, tripRevenue: 2500 },
  { id: "t6", tripNumber: "TRP-1006", source: "Austin", destination: "Houston", vehicleId: "v5", driverId: "d2", cargo: "Beverages", cargoWeight: 2500, plannedDistance: 260, estimatedRevenue: 1500, dispatchDate: "2026-05-30", expectedArrival: "2026-05-31", status: "Cancelled", createdAt: "2026-05-29", cancelledAt: "2026-05-30" },
];

export const seedMaintenance: MaintenanceLog[] = [
  { id: "m1", vehicleId: "v4", type: "Engine Overhaul", description: "Full engine service and turbo replacement", startDate: "2026-07-05", cost: 6200, technician: "Jake Miller", status: "In Progress" },
  { id: "m2", vehicleId: "v1", type: "Tire Replacement", description: "Replaced 4 rear tires", startDate: "2026-06-15", endDate: "2026-06-15", cost: 1800, technician: "Sam Ortiz", status: "Completed" },
  { id: "m3", vehicleId: "v3", type: "Brake Service", description: "Brake pads and fluid", startDate: "2026-06-25", endDate: "2026-06-26", cost: 750, technician: "Jake Miller", status: "Completed" },
];

export const seedFuel: FuelLog[] = [
  { id: "f1", vehicleId: "v2", tripId: "t1", date: "2026-07-08", quantity: 320, cost: 1120, station: "ShellPro North", odometer: 210000, distance: 1400, efficiency: 4.38 },
  { id: "f2", vehicleId: "v3", tripId: "t3", date: "2026-06-20", quantity: 42, cost: 168, station: "BP Seattle", odometer: 89000, distance: 290, efficiency: 6.9 },
  { id: "f3", vehicleId: "v1", tripId: "t5", date: "2026-06-28", quantity: 88, cost: 352, station: "Exxon East", odometer: 145000, distance: 360, efficiency: 4.09 },
  { id: "f4", vehicleId: "v7", tripId: "t2", date: "2026-07-09", quantity: 150, cost: 540, station: "ShellPro South", odometer: 98000, distance: 660, efficiency: 4.4 },
];

export const seedExpenses: Expense[] = [
  { id: "e1", vehicleId: "v2", tripId: "t1", type: "Fuel", amount: 1120, date: "2026-07-08", description: "Long haul fuel" },
  { id: "e2", vehicleId: "v2", tripId: "t1", type: "Toll", amount: 180, date: "2026-07-09", description: "Highway tolls" },
  { id: "e3", vehicleId: "v4", type: "Maintenance", amount: 6200, date: "2026-07-05", description: "Engine overhaul" },
  { id: "e4", vehicleId: "v1", type: "Insurance", amount: 900, date: "2026-06-01", description: "Quarterly insurance" },
  { id: "e5", vehicleId: "v7", tripId: "t2", type: "Parking", amount: 60, date: "2026-07-09", description: "Overnight parking" },
  { id: "e6", vehicleId: "v3", type: "Maintenance", amount: 750, date: "2026-06-26", description: "Brake service" },
];

export const seedNotifications: AppNotification[] = [
  { id: "n1", title: "Trip Dispatched", message: "TRP-1001 dispatched to Austin", type: "Trip Assigned", date: "2026-07-08", read: false },
  { id: "n2", title: "Maintenance Scheduled", message: "Hauler 04 sent to shop for engine overhaul", type: "Maintenance Scheduled", date: "2026-07-05", read: false },
  { id: "n3", title: "License Expiring", message: "Tom Becker's license expires soon", type: "License Expiring", date: "2026-07-01", read: false },
  { id: "n4", title: "Trip Completed", message: "TRP-1005 completed successfully", type: "Trip Completed", date: "2026-06-29", read: true },
];

export const seedSettings: Settings = {
  companyName: "TransitOps Logistics Inc.",
  regions: ["North", "South", "East", "West"],
  vehicleTypes: ["Heavy Truck", "Medium Truck", "Van"],
  expenseCategories: ["Fuel", "Maintenance", "Toll", "Parking", "Insurance", "Miscellaneous"],
  licenseCategories: ["Class A", "Class B", "Class C"],
};
