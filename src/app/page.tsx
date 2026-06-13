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
      <div className="mx-auto w-full max-w-5xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
                Khata
              </p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Customers & balances
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                This is the customer list. Add a customer, record a sale on
                credit, and mark payments in one place.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/add-customer"
                className="inline-flex min-h-[3rem] items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Add customer
              </Link>
              <Link
                href="/add-transaction"
                className="inline-flex min-h-[3rem] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                Add transaction
              </Link>
            </div>
          </div>

          {customers.length === 0 ? (
            <div className="mt-12 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-xl font-semibold text-slate-950">
                No customers yet
              </p>
              <p className="mt-3 text-base leading-7 text-slate-600">
                Start by adding your first customer. Then you can record sales
                on credit and payments.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4">
              {customers.map((customer) => {
                const balance = calculateBalance(customer.transactions);
                const balanceLabel =
                  balance === 0
                    ? "Settled"
                    : balance > 0
                      ? "Customer owes"
                      : "Customer paid ahead";

                return (
                  <article
                    key={customer.id}
                    className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xl font-semibold text-slate-950">
                          {customer.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {customer.phone}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                          {balanceLabel}
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">
                          {currencyFormatter.format(Math.abs(balance))}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600">
                      <span>{customer.transactions.length} records</span>
                      <span className="rounded-full bg-slate-200 px-3 py-1">
                        Updated {customer.updatedAt.toLocaleDateString()}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
