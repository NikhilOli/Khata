"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "NPR",
  maximumFractionDigits: 0,
});

type Transaction = {
  id: string;
  amount: number;
  type: string;
  date: string | Date;
  note: string | null;
};

type Customer = {
  id: string;
  name: string;
  phone: string | null;
  transactions: Transaction[];
};

type FilterType = "ALL" | "OWES" | "PAID";

export function CustomerSearch({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");

  const filteredCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return customers
      .map((customer) => {
        const balance = customer.transactions.reduce((sum, transaction) => {
          return (
            sum +
            (transaction.type === "CREDIT"
              ? transaction.amount
              : -transaction.amount)
          );
        }, 0);

        return { customer, balance };
      })
      .filter(({ customer, balance }) => {
        const nameMatch = customer.name.toLowerCase().includes(normalizedQuery);
        const phoneMatch = customer.phone?.includes(normalizedQuery);
        const queryMatches = !normalizedQuery || nameMatch || phoneMatch;

        const filterMatches =
          filter === "ALL" ||
          (filter === "OWES" && balance > 0) ||
          (filter === "PAID" && balance < 0);

        return queryMatches && filterMatches;
      });
  }, [customers, query, filter]);

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-col gap-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-slate-700">Quick actions</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === "ALL" ? "bg-indigo-600 text-white" : "bg-white text-slate-700 shadow-sm"}`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter("OWES")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === "OWES" ? "bg-rose-600 text-white" : "bg-white text-slate-700 shadow-sm"}`}
          >
            Owes money
          </button>
          <button
            type="button"
            onClick={() => setFilter("PAID")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === "PAID" ? "bg-emerald-600 text-white" : "bg-white text-slate-700 shadow-sm"}`}
          >
            Paid ahead
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <label className="relative block w-full">
          <span className="sr-only">Search customers</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search customer name or phone"
            className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        <div className="rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
          Showing {filteredCustomers.length} of {customers.length}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredCustomers.map(({ customer, balance }) => {
          const statusLabel =
            balance === 0 ? "Settled" : balance > 0 ? "Owes" : "Paid ahead";
          const statusColor =
            balance === 0
              ? "bg-slate-100 text-slate-700"
              : balance > 0
                ? "bg-rose-100 text-rose-700"
                : "bg-emerald-100 text-emerald-700";

          return (
            <div
              key={customer.id}
              className="group rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:border-indigo-500 hover:bg-white sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xl font-semibold text-slate-950 group-hover:text-indigo-700">
                    {customer.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {customer.phone || "No phone"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {statusLabel}
                  </p>
                  <p
                    className={`mt-2 text-2xl font-semibold ${balance === 0 ? "text-slate-950" : balance > 0 ? "text-rose-600" : "text-emerald-600"}`}
                  >
                    {currencyFormatter.format(Math.abs(balance))}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                <Link
                  href={`/customers/${customer.id}`}
                  className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-slate-100"
                >
                  View details
                </Link>
                <Link
                  href={`/customers/${customer.id}/add-transaction?type=CREDIT`}
                  className="inline-flex items-center justify-center rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                >
                  Add sale
                </Link>
                <Link
                  href={`/customers/${customer.id}/add-transaction?type=PAYMENT`}
                  className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Add payment
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
