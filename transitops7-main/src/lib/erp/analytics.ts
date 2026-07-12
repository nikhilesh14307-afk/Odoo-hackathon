import type { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, Expense } from "./types";

export function computeMetrics(
  vehicles: Vehicle[],
  drivers: Driver[],
  trips: Trip[],
  maintenance: MaintenanceLog[],
  fuel: FuelLog[],
  expenses: Expense[],
) {
  const active = vehicles.filter((v) => v.status !== "Retired").length;
  const available = vehicles.filter((v) => v.status === "Available").length;
  const onTrip = vehicles.filter((v) => v.status === "On Trip").length;
  const inShop = vehicles.filter((v) => v.status === "In Shop").length;
  const retired = vehicles.filter((v) => v.status === "Retired").length;

  const driversOnDuty = drivers.filter((d) => d.status === "Available" || d.status === "On Trip").length;
  const driversOnTrip = drivers.filter((d) => d.status === "On Trip").length;
  const driversAvailable = drivers.filter((d) => d.status === "Available").length;
  const driversSuspended = drivers.filter((d) => d.status === "Suspended").length;

  const activeTrips = trips.filter((t) => t.status === "Dispatched").length;
  const pendingTrips = trips.filter((t) => t.status === "Draft").length;
  const completedTrips = trips.filter((t) => t.status === "Completed").length;

  const fuelCost = fuel.reduce((s, f) => s + f.cost, 0);
  const maintenanceCost = maintenance.reduce((s, m) => s + m.cost, 0);
  const otherExpenses = expenses
    .filter((e) => e.type !== "Fuel" && e.type !== "Maintenance")
    .reduce((s, e) => s + e.amount, 0);
  const operationalCost = fuelCost + maintenanceCost + otherExpenses;

  const revenue = trips
    .filter((t) => t.status === "Completed")
    .reduce((s, t) => s + (t.tripRevenue ?? t.estimatedRevenue), 0);
  const profit = revenue - operationalCost;

  const fleetUtilization = active > 0 ? Math.round((onTrip / active) * 100) : 0;

  return {
    total: vehicles.length,
    active,
    available,
    onTrip,
    inShop,
    retired,
    driversOnDuty,
    driversOnTrip,
    driversAvailable,
    driversSuspended,
    activeTrips,
    pendingTrips,
    completedTrips,
    fuelCost,
    maintenanceCost,
    operationalCost,
    revenue,
    profit,
    fleetUtilization,
  };
}

export function tripsPerMonth(trips: Trip[]) {
  const buckets: Record<string, number> = {};
  trips.forEach((t) => {
    const m = (t.dispatchDate || t.createdAt).slice(0, 7);
    buckets[m] = (buckets[m] || 0) + 1;
  });
  return Object.entries(buckets)
    .sort()
    .map(([month, count]) => ({ month: month.slice(5), trips: count }));
}

export function fuelByMonth(fuel: FuelLog[]) {
  const buckets: Record<string, number> = {};
  fuel.forEach((f) => {
    const m = f.date.slice(0, 7);
    buckets[m] = (buckets[m] || 0) + f.quantity;
  });
  return Object.entries(buckets)
    .sort()
    .map(([month, liters]) => ({ month: month.slice(5), liters }));
}

export function expensesByCategory(expenses: Expense[]) {
  const buckets: Record<string, number> = {};
  expenses.forEach((e) => {
    buckets[e.type] = (buckets[e.type] || 0) + e.amount;
  });
  return Object.entries(buckets).map(([name, value]) => ({ name, value }));
}

export function vehicleStatusDist(vehicles: Vehicle[]) {
  const order = ["Available", "On Trip", "In Shop", "Retired"];
  return order.map((name) => ({ name, value: vehicles.filter((v) => v.status === name).length }));
}

export function driverStatusDist(drivers: Driver[]) {
  const order = ["Available", "On Trip", "Off Duty", "Suspended"];
  return order.map((name) => ({ name, value: drivers.filter((d) => d.status === name).length }));
}
