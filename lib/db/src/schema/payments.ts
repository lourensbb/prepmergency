import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  pfPaymentId: text("pf_payment_id").notNull().unique(),
  paymentStatus: text("payment_status").notNull(),
  amountGross: text("amount_gross"),
  itemName: text("item_name"),
  emailAddress: text("email_address"),
  buyerFirstName: text("buyer_first_name"),
  buyerLastName: text("buyer_last_name"),
  isComplete: boolean("is_complete").default(false).notNull(),
  rawPayload: text("raw_payload"),
  userId: text("user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
