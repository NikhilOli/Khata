import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import NepaliDate from "nepali-date-converter";

async function getCustomer(customerId: string) {
  return prisma.customer.findUnique({
    where: { id: customerId },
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

type AddTransactionPageProps = {
  params: { customerId: string } | Promise<{ customerId: string }>;
  searchParams: { type?: string };
};

function formatNepaliDate(dateValue: string | Date) {
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  const nepaliDate = new NepaliDate(date);
  return nepaliDate.format("DD MMMM YYYY");
}

export default async function AddTransactionPage({
  params,
  searchParams,
}: AddTransactionPageProps) {
  const { customerId } = await params;
  const customer = await getCustomer(customerId);
  const defaultType = searchParams.type === "PAYMENT" ? "PAYMENT" : "CREDIT";

  if (!customer) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-700">
              Khata
            </p>
            <h1 className="text-3xl font-semibold text-slate-950">
              Add transaction
            </h1>
            <p className="text-base leading-7 text-slate-600">
              Add a sale on credit or a payment for {customer.name}. The balance
              updates automatically.
            </p>
          </div>

          <form action={createTransaction} className="mt-8 space-y-5">
            <input type="hidden" name="customerId" value={customer.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor="amount"
                >
                  Amount (NPR)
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

              <div>
                <label
                  className="mb-2 block text-sm font-semibold text-slate-700"
                  htmlFor="type"
                >
                  Type
                </label>
                <select
                  id="type"
                  name="type"
                  defaultValue={defaultType}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="CREDIT">Sale on credit</option>
                  <option value="PAYMENT">Payment</option>
                </select>
                <p className="mt-2 text-sm text-slate-500">
                  Choose sale for credit owed by the customer, or payment to
                  reduce the balance.
                </p>
              </div>
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
                htmlFor="note"
              >
                Short note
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
                htmlFor="date"
              >
                Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                defaultValue={new Date().toISOString().slice(0, 10)}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-2 text-sm text-slate-500">
                English date input only. Actual Nepali BS date for today:{" "}
                {formatNepaliDate(new Date())}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={`/customers/${customer.id}`}
                className="inline-flex min-h-[3rem] items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="inline-flex min-h-[3rem] items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-indigo-700"
              >
                Save record
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
