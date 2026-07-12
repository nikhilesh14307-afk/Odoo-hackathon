import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type {
  User,
  Role,
  Vehicle,
  Driver,
  Trip,
  MaintenanceLog,
  FuelLog,
  Expense,
  AppNotification,
  Settings,
} from "./types";
import {
  seedUsers,
  seedVehicles,
  seedDrivers,
  seedTrips,
  seedMaintenance,
  seedFuel,
  seedExpenses,
  seedNotifications,
  seedSettings,
} from "./seed";

const STORAGE_KEY = "transitops-data-v1";
const AUTH_KEY = "transitops-auth-v1";

interface DataState {
  users: User[];
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenance: MaintenanceLog[];
  fuel: FuelLog[];
  expenses: Expense[];
  notifications: AppNotification[];
  settings: Settings;
}

const initialData: DataState = {
  users: seedUsers,
  vehicles: seedVehicles,
  drivers: seedDrivers,
  trips: seedTrips,
  maintenance: seedMaintenance,
  fuel: seedFuel,
  expenses: seedExpenses,
  notifications: seedNotifications,
  settings: seedSettings,
};

// RBAC — which roles can perform write actions on modules
export const permissions: Record<Role, string[]> = {
  Admin: ["*"],
  "Fleet Manager": ["vehicles", "drivers", "trips", "maintenance", "fuel", "expenses", "reports"],
  Driver: ["trips", "fuel"],
  "Safety Officer": ["drivers", "maintenance", "reports"],
  "Financial Analyst": ["expenses", "reports", "fuel"],
};

export function can(role: Role | undefined, module: string): boolean {
  if (!role) return false;
  const p = permissions[role];
  return p.includes("*") || p.includes(module);
}

const uid = () => Math.random().toString(36).slice(2, 10);

interface StoreContextValue extends DataState {
  hydrated: boolean;
  currentUser: User | null;
  theme: "light" | "dark";
  toggleTheme: () => void;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  // vehicles
  addVehicle: (v: Omit<Vehicle, "id">) => boolean;
  updateVehicle: (v: Vehicle) => void;
  deleteVehicle: (id: string) => void;
  // drivers
  addDriver: (d: Omit<Driver, "id">) => void;
  updateDriver: (d: Driver) => void;
  deleteDriver: (id: string) => void;
  // trips
  addTrip: (t: Omit<Trip, "id" | "tripNumber" | "createdAt" | "status">) => void;
  dispatchTrip: (id: string) => void;
  completeTrip: (id: string, data: { finalOdometer: number; actualDistance: number; fuelConsumed: number; tripRevenue: number }) => void;
  cancelTrip: (id: string) => void;
  deleteTrip: (id: string) => void;
  // maintenance
  addMaintenance: (m: Omit<MaintenanceLog, "id">) => void;
  updateMaintenance: (m: MaintenanceLog) => void;
  closeMaintenance: (id: string) => void;
  deleteMaintenance: (id: string) => void;
  // fuel
  addFuel: (f: Omit<FuelLog, "id" | "efficiency">) => void;
  deleteFuel: (id: string) => void;
  // expenses
  addExpense: (e: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
  // notifications
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  updateSettings: (s: Settings) => void;
  updateProfile: (u: Partial<User>) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataState>(initialData);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData(JSON.parse(raw));
      const auth = localStorage.getItem(AUTH_KEY);
      if (auth) setCurrentUser(JSON.parse(auth));
      const t = (localStorage.getItem("transitops-theme") as "light" | "dark") || "light";
      setTheme(t);
      document.documentElement.classList.toggle("dark", t === "dark");
    } catch {
      /* noop */
    }
    setHydrated(true);
  }, []);

  const persist = (next: DataState) => {
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* noop */
    }
  };

  const notify = (title: string, message: string, type: string) => {
    setData((prev) => {
      const next = {
        ...prev,
        notifications: [
          { id: uid(), title, message, type, date: new Date().toISOString().slice(0, 10), read: false },
          ...prev.notifications,
        ],
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* noop */
      }
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("transitops-theme", next);
      } catch {
        /* noop */
      }
      return next;
    });
  };

  const login = (email: string, password: string) => {
    const user = data.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!user) {
      toast.error("Invalid email or password");
      return false;
    }
    setCurrentUser(user);
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    } catch {
      /* noop */
    }
    toast.success(`Welcome back, ${user.name}`);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      /* noop */
    }
  };

  // ---- Vehicles ----
  const addVehicle: StoreContextValue["addVehicle"] = (v) => {
    if (data.vehicles.some((x) => x.regNumber.toLowerCase() === v.regNumber.toLowerCase())) {
      toast.error("Registration number must be unique");
      return false;
    }
    persist({ ...data, vehicles: [{ ...v, id: uid() }, ...data.vehicles] });
    toast.success("Vehicle added");
    return true;
  };
  const updateVehicle: StoreContextValue["updateVehicle"] = (v) => {
    persist({ ...data, vehicles: data.vehicles.map((x) => (x.id === v.id ? v : x)) });
    toast.success("Vehicle updated");
  };
  const deleteVehicle = (id: string) => {
    persist({ ...data, vehicles: data.vehicles.filter((x) => x.id !== id) });
    toast.success("Vehicle deleted");
  };

  // ---- Drivers ----
  const addDriver: StoreContextValue["addDriver"] = (d) => {
    persist({ ...data, drivers: [{ ...d, id: uid() }, ...data.drivers] });
    toast.success("Driver added");
  };
  const updateDriver: StoreContextValue["updateDriver"] = (d) => {
    persist({ ...data, drivers: data.drivers.map((x) => (x.id === d.id ? d : x)) });
    toast.success("Driver updated");
  };
  const deleteDriver = (id: string) => {
    persist({ ...data, drivers: data.drivers.filter((x) => x.id !== id) });
    toast.success("Driver deleted");
  };

  // ---- Trips ----
  const nextTripNumber = () => {
    const nums = data.trips.map((t) => parseInt(t.tripNumber.replace(/\D/g, ""), 10) || 0);
    return `TRP-${Math.max(1000, ...nums) + 1}`;
  };
  const addTrip: StoreContextValue["addTrip"] = (t) => {
    const trip: Trip = {
      ...t,
      id: uid(),
      tripNumber: nextTripNumber(),
      status: "Draft",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist({ ...data, trips: [trip, ...data.trips] });
    toast.success(`Trip ${trip.tripNumber} created`);
  };

  const dispatchTrip = (id: string) => {
    const trip = data.trips.find((t) => t.id === id);
    if (!trip) return;
    const vehicle = data.vehicles.find((v) => v.id === trip.vehicleId);
    const driver = data.drivers.find((d) => d.id === trip.driverId);
    if (!vehicle || !driver) {
      toast.error("Vehicle or driver not found");
      return;
    }
    if (vehicle.status === "Retired") return void toast.error("Vehicle is retired");
    if (vehicle.status === "In Shop") return void toast.error("Vehicle is in shop");
    if (vehicle.status === "On Trip") return void toast.error("Vehicle already on a trip");
    if (vehicle.status !== "Available") return void toast.error("Vehicle not available");
    if (driver.status === "Suspended") return void toast.error("Driver is suspended");
    if (driver.status === "On Trip") return void toast.error("Driver already on a trip");
    if (driver.status !== "Available") return void toast.error("Driver not available");
    if (new Date(driver.licenseExpiry) < new Date()) return void toast.error("Driver license expired");
    if (vehicle.maxLoad < trip.cargoWeight) return void toast.error("Cargo weight exceeds vehicle capacity");

    const now = new Date().toISOString().slice(0, 10);
    persist({
      ...data,
      trips: data.trips.map((t) => (t.id === id ? { ...t, status: "Dispatched", dispatchedAt: now } : t)),
      vehicles: data.vehicles.map((v) => (v.id === vehicle.id ? { ...v, status: "On Trip" } : v)),
      drivers: data.drivers.map((d) => (d.id === driver.id ? { ...d, status: "On Trip" } : d)),
    });
    toast.success(`${trip.tripNumber} dispatched`);
    notify("Trip Dispatched", `${trip.tripNumber} dispatched to ${trip.destination}`, "Trip Assigned");
  };

  const completeTrip: StoreContextValue["completeTrip"] = (id, cdata) => {
    const trip = data.trips.find((t) => t.id === id);
    if (!trip) return;
    const now = new Date().toISOString().slice(0, 10);
    persist({
      ...data,
      trips: data.trips.map((t) => (t.id === id ? { ...t, status: "Completed", completedAt: now, ...cdata } : t)),
      vehicles: data.vehicles.map((v) =>
        v.id === trip.vehicleId ? { ...v, status: v.status === "Retired" ? v.status : "Available", odometer: cdata.finalOdometer || v.odometer } : v,
      ),
      drivers: data.drivers.map((d) => (d.id === trip.driverId ? { ...d, status: "Available" } : d)),
    });
    toast.success(`${trip.tripNumber} completed`);
    notify("Trip Completed", `${trip.tripNumber} completed`, "Trip Completed");
    notify("Vehicle Returned", `Vehicle for ${trip.tripNumber} is back and available`, "Vehicle Returned");
  };

  const cancelTrip = (id: string) => {
    const trip = data.trips.find((t) => t.id === id);
    if (!trip) return;
    const wasDispatched = trip.status === "Dispatched";
    const now = new Date().toISOString().slice(0, 10);
    persist({
      ...data,
      trips: data.trips.map((t) => (t.id === id ? { ...t, status: "Cancelled", cancelledAt: now } : t)),
      vehicles: wasDispatched
        ? data.vehicles.map((v) => (v.id === trip.vehicleId && v.status === "On Trip" ? { ...v, status: "Available" } : v))
        : data.vehicles,
      drivers: wasDispatched
        ? data.drivers.map((d) => (d.id === trip.driverId && d.status === "On Trip" ? { ...d, status: "Available" } : d))
        : data.drivers,
    });
    toast.success(`${trip.tripNumber} cancelled`);
  };
  const deleteTrip = (id: string) => {
    persist({ ...data, trips: data.trips.filter((t) => t.id !== id) });
    toast.success("Trip deleted");
  };

  // ---- Maintenance ----
  const addMaintenance: StoreContextValue["addMaintenance"] = (m) => {
    persist({
      ...data,
      maintenance: [{ ...m, id: uid() }, ...data.maintenance],
      vehicles: data.vehicles.map((v) => (v.id === m.vehicleId && v.status !== "Retired" ? { ...v, status: "In Shop" } : v)),
    });
    toast.success("Maintenance scheduled");
    notify("Maintenance Scheduled", `Vehicle sent to shop: ${m.type}`, "Maintenance Scheduled");
  };
  const updateMaintenance: StoreContextValue["updateMaintenance"] = (m) => {
    persist({ ...data, maintenance: data.maintenance.map((x) => (x.id === m.id ? m : x)) });
    toast.success("Maintenance updated");
  };
  const closeMaintenance = (id: string) => {
    const m = data.maintenance.find((x) => x.id === id);
    if (!m) return;
    const now = new Date().toISOString().slice(0, 10);
    persist({
      ...data,
      maintenance: data.maintenance.map((x) => (x.id === id ? { ...x, status: "Completed", endDate: x.endDate || now } : x)),
      vehicles: data.vehicles.map((v) => (v.id === m.vehicleId && v.status === "In Shop" ? { ...v, status: "Available" } : v)),
    });
    toast.success("Maintenance completed");
    notify("Maintenance Completed", "Vehicle is back in service", "Maintenance Completed");
  };
  const deleteMaintenance = (id: string) => {
    persist({ ...data, maintenance: data.maintenance.filter((x) => x.id !== id) });
    toast.success("Maintenance deleted");
  };

  // ---- Fuel ----
  const addFuel: StoreContextValue["addFuel"] = (f) => {
    const efficiency = f.quantity > 0 ? +(f.distance / f.quantity).toFixed(2) : 0;
    persist({ ...data, fuel: [{ ...f, id: uid(), efficiency }, ...data.fuel] });
    toast.success("Fuel log added");
    notify("Fuel Added", `${f.quantity}L logged`, "Fuel Added");
  };
  const deleteFuel = (id: string) => {
    persist({ ...data, fuel: data.fuel.filter((x) => x.id !== id) });
    toast.success("Fuel log deleted");
  };

  // ---- Expenses ----
  const addExpense: StoreContextValue["addExpense"] = (e) => {
    persist({ ...data, expenses: [{ ...e, id: uid() }, ...data.expenses] });
    toast.success("Expense added");
    notify("Expense Added", `${e.type}: $${e.amount}`, "Expense Added");
  };
  const deleteExpense = (id: string) => {
    persist({ ...data, expenses: data.expenses.filter((x) => x.id !== id) });
    toast.success("Expense deleted");
  };

  const markNotificationRead = (id: string) => {
    persist({ ...data, notifications: data.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) });
  };
  const markAllRead = () => {
    persist({ ...data, notifications: data.notifications.map((n) => ({ ...n, read: true })) });
  };
  const updateSettings = (s: Settings) => {
    persist({ ...data, settings: s });
    toast.success("Settings saved");
  };
  const updateProfile: StoreContextValue["updateProfile"] = (u) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...u };
    setCurrentUser(updated);
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    } catch {
      /* noop */
    }
    persist({ ...data, users: data.users.map((x) => (x.id === updated.id ? updated : x)) });
    toast.success("Profile updated");
  };

  const value: StoreContextValue = {
    ...data,
    hydrated,
    currentUser,
    theme,
    toggleTheme,
    login,
    logout,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addDriver,
    updateDriver,
    deleteDriver,
    addTrip,
    dispatchTrip,
    completeTrip,
    cancelTrip,
    deleteTrip,
    addMaintenance,
    updateMaintenance,
    closeMaintenance,
    deleteMaintenance,
    addFuel,
    deleteFuel,
    addExpense,
    deleteExpense,
    markNotificationRead,
    markAllRead,
    updateSettings,
    updateProfile,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
