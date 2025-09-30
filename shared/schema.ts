import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone"),
  profilePhoto: text("profile_photo"),
  address: text("address"),
  emergencyContact: text("emergency_contact"),
  isDriver: boolean("is_driver").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const drivers = pgTable("drivers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  cpf: text("cpf").notNull(),
  cnh: text("cnh").notNull(),
  vehicleType: text("vehicle_type").notNull(),
  vehiclePlate: text("vehicle_plate").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleColor: text("vehicle_color").notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("5.00"),
  isAvailable: boolean("is_available").default(true),
  dailyEarnings: decimal("daily_earnings", { precision: 10, scale: 2 }).default("0.00"),
  todayTrips: text("today_trips").default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  icon: text("icon").notNull().default("map-marker"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trips = pgTable("trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  driverId: varchar("driver_id").references(() => drivers.id),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  originLat: decimal("origin_lat", { precision: 10, scale: 8 }),
  originLng: decimal("origin_lng", { precision: 11, scale: 8 }),
  destLat: decimal("dest_lat", { precision: 10, scale: 8 }),
  destLng: decimal("dest_lng", { precision: 11, scale: 8 }),
  vehicleType: text("vehicle_type").notNull().default("standard"),
  status: text("status").notNull().default("pending"),
  price: decimal("price", { precision: 10, scale: 2 }),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  name: true,
  email: true,
  password: true,
  phone: true,
  profilePhoto: true,
  address: true,
  emergencyContact: true,
  isDriver: true,
}).extend({
  phone: z.string().max(15).optional(),
  name: z.string().min(2).max(100),
});

export const insertDriverSchema = createInsertSchema(drivers).pick({
  userId: true,
  cpf: true,
  cnh: true,
  vehicleType: true,
  vehiclePlate: true,
  vehicleModel: true,
  vehicleColor: true,
});

export const insertDestinationSchema = createInsertSchema(destinations).pick({
  userId: true,
  name: true,
  address: true,
  latitude: true,
  longitude: true,
  icon: true,
});

export const insertTripSchema = createInsertSchema(trips).pick({
  userId: true,
  origin: true,
  destination: true,
  originLat: true,
  originLng: true,
  destLat: true,
  destLng: true,
  vehicleType: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = typeof destinations.$inferSelect;
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Trip = typeof trips.$inferSelect;
