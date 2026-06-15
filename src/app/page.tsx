import Link from "next/link";
import { prisma } from "@/lib/prisma";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "NPR",
  maximumFractionDigits: 0,
});

async function getCustomers() {
  return prisma.customer.findMany({
    orderBy: { updatedAt: "desc" },
    include: { transactions: true },
  });
}

function calculateBalance(
  transactions: Array<{ amount: number; type: string }>,
) {
  return transactions.reduce((sum, transaction) => {
    return (
      sum +
      (transaction.type === "CREDIT" ? transaction.amount : -transaction.amount)
    );
  }, 0);
}

export default async function HomePage() {
  const customers = await getCustomers();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-indigo-700">
              खाता
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Customer Ledger
            </h1>
            <p className="text-sm leading-6 text-slate-600 sm:text-base">
              Tap the customer name, then write item, amount and date like a
              notebook.
            </p>
          </div>

          {customers.length === 0 ? (
            <div className="mt-8 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-xl font-semibold text-slate-950">
                No customers yet
              </p>
              <p className="mt-3 text-base leading-7 text-slate-600">
                Add one customer and open their ledger.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-3">
              {customers.map((customer) => {
                const balance = calculateBalance(customer.transactions);
                const balanceLabel =
                  balance === 0
                    ? "Settled"
                    : balance > 0
                      ? "Owes"
                      : "Paid ahead";
                const balanceColor =
                  balance === 0
                    ? "text-slate-700"
                    : balance > 0
                      ? "text-rose-600"
                      : "text-emerald-600";

                return (
                  <Link
                    key={customer.id}
                    href={`/customers/${customer.id}`}
                    className="group block rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:border-indigo-500 hover:bg-white sm:p-6"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                          {balanceLabel}
                        </p>
                        <p
                          className={`mt-2 text-2xl font-semibold ${balanceColor}`}
                        >
                          {currencyFormatter.format(Math.abs(balance))}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex justify-center">
            <Link
              href="/add-customer"
              className="inline-flex min-h-[3rem] items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Add customer
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
