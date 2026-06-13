import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "NPR",
  maximumFractionDigits: 0,
});

async function getCustomer(customerId: string) {
  return prisma.customer.findUnique({
    where: { id: customerId },
    include: {
      transactions: {
        orderBy: { date: "desc" },
      },
    },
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

type CustomerDetailPageProps = {
  params: { customerId: string } | Promise<{ customerId: string }>;
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { customerId } = await params;
  const customer = await getCustomer(customerId);

  if (!customer) {
    notFound();
  }

  const balance = calculateBalance(customer.transactions);
  const balanceLabel =
    balance === 0 ? "Settled" : balance > 0 ? "Owes money" : "Paid ahead";
  const balanceColor =
    balance === 0
      ? "text-slate-500"
      : balance > 0
        ? "text-rose-600"
        : "text-emerald-600";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto w-full max-w-4xl space-y-5">
        <div className="grid gap-3 sm:flex sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Back to customers
          </Link>
          <Link
            href={`/customers/${customer.id}/add-transaction`}
            className="inline-flex min-h-[3rem] items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Add record
          </Link>
        </div>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
            Customer
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            {customer.name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {customer.phone || "No phone number"}
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Current balance
            </p>
            <p
              className={`mt-3 text-4xl font-semibold tracking-tight ${balanceColor}`}
            >
              {balance > 0 ? "+" : balance < 0 ? "-" : ""}
              {currencyFormatter.format(Math.abs(balance))}
            </p>
            <p className="mt-2 text-sm text-slate-600">{balanceLabel}</p>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
                Records
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {customer.transactions.length} record
                {customer.transactions.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {customer.transactions.length === 0 ? (
            <div className="mt-8 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <p className="text-lg font-semibold text-slate-950">
                No records yet
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Add a sale or payment to see the customer balance update
                automatically.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {customer.transactions.map((transaction) => (
                <article
                  key={transaction.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-slate-950">
                        {transaction.type === "CREDIT"
                          ? "Sale on credit"
                          : "Payment"}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        {transaction.note || "No note"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-base font-semibold ${
                          transaction.type === "CREDIT"
                            ? "text-rose-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {transaction.type === "CREDIT" ? "+" : "-"}
                        {currencyFormatter.format(transaction.amount)}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
