import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import NepaliDate from "nepali-date-converter";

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

async function createTransaction(formData: FormData) {
  "use server";

  const customerId = formData.get("customerId")?.toString();
  const amount = Number(formData.get("amount")?.toString());
  const type = formData.get("type")?.toString();
  const note = formData.get("note")?.toString();
  const dateValue = formData.get("date")?.toString();

  if (!customerId) {
    throw new Error("Customer is required");
  }

  if (!type || !["CREDIT", "PAYMENT"].includes(type)) {
    throw new Error("Transaction type is required");
  }

  if (!amount || Number.isNaN(amount) || amount <= 0) {
    throw new Error("Amount must be a positive number");
  }

  const date = dateValue ? new Date(dateValue) : new Date();

  await prisma.transaction.create({
    data: {
      customerId,
      amount,
      note,
      date,
      type: type as "CREDIT" | "PAYMENT",
    },
  });

  redirect(`/customers/${customerId}`);
}

type CustomerDetailPageProps = {
  params: { customerId: string } | Promise<{ customerId: string }>;
};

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

function formatEnglishDate(dateValue: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateValue));
}

function formatNepaliDate(dateValue: string | Date) {
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  const nepaliDate = new NepaliDate(date);
  return nepaliDate.format("DD MMMM YYYY");
}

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
    balance === 0 ? "Settled" : balance > 0 ? "Owes" : "Paid ahead";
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
            Back
          </Link>
        </div>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
            Ledger
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            {customer.name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {customer.phone || "No phone"}
          </p>

          <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Balance / बाँकी
            </p>
            <p
              className={`mt-3 text-4xl font-semibold tracking-tight ${balanceColor}`}
            >
              {balance > 0 ? "+" : balance < 0 ? "-" : ""}
              {currencyFormatter.format(Math.abs(balance))}
            </p>
            <p className="mt-2 text-sm text-slate-600">{balanceLabel}</p>
          </div>

          <div className="mt-10 space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
                Records
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {customer.transactions.length} record
                {customer.transactions.length === 1 ? "" : "s"}
              </p>
            </div>

            {customer.transactions.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <p className="text-lg font-semibold text-slate-950">
                  No entries yet
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Write the first item, amount and date below.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {customer.transactions.map((transaction) => {
                  const englishDate = formatEnglishDate(transaction.date);
                  const nepaliDate = formatNepaliDate(transaction.date);

                  return (
                    <article
                      key={transaction.id}
                      className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-base font-semibold text-slate-950">
                            {transaction.note || "No note"}
                          </p>
                          <p className="mt-2 text-sm text-slate-600">
                            {englishDate} • {nepaliDate}
                          </p>
                        </div>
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
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-700">
              Add a new item / नयाँ लेख राख्नुहोस्
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Write what the customer bought or paid, then save.
            </p>

            <form action={createTransaction} className="mt-8 space-y-5">
              <input type="hidden" name="customerId" value={customer.id} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className="mb-2 block text-sm font-semibold text-slate-700"
                    htmlFor="note"
                  >
                    Item / नोट
                  </label>
                  <input
                    id="note"
                    name="note"
                    type="text"
                    placeholder="e.g. 2 plates momo"
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label
                    className="mb-2 block text-sm font-semibold text-slate-700"
                    htmlFor="amount"
                  >
                    Amount / राशि
                  </label>
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="1"
                    placeholder="e.g. 1200"
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className="mb-2 block text-sm font-semibold text-slate-700"
                    htmlFor="type"
                  >
                    Type / प्रकार
                  </label>
                  <select
                    id="type"
                    name="type"
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="CREDIT">Sale on credit</option>
                    <option value="PAYMENT">Payment</option>
                  </select>
                </div>

                <div>
                  <label
                    className="mb-2 block text-sm font-semibold text-slate-700"
                    htmlFor="date"
                  >
                    Date / मिति
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <p className="mt-2 text-sm text-slate-500">
                    Enter the English date. Actual Nepali BS date for today:{" "}
                    {formatNepaliDate(new Date())}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/"
                  className="inline-flex min-h-[3rem] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Back
                </Link>
                <button
                  type="submit"
                  className="inline-flex min-h-[3rem] items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-indigo-700"
                >
                  Save / सेभ
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
