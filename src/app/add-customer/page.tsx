import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

async function createCustomer(formData: FormData) {
  "use server";

  const name = formData.get("name")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();

  if (!name) {
    throw new Error("Name is required");
  }

  if (!phone) {
    throw new Error("Phone number is required");
  }

  await prisma.customer.create({
    data: {
      name,
      phone,
    },
  });

  redirect("/");
}

export default function AddCustomerPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-700">
              खाता
            </p>
            <h1 className="text-3xl font-semibold text-slate-950">
              Add customer / ग्राहक थप्नुहोस्
            </h1>
            <p className="text-base leading-7 text-slate-600">
              Write the customer name and phone. Then open their ledger and add
              items.
            </p>
          </div>

          <form action={createCustomer} className="mt-8 space-y-5">
            <div>
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
                htmlFor="name"
              >
                Name / नाम
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="e.g. Sita Sharma"
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
                htmlFor="phone"
              >
                Phone / फोन
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 98XXXXXXXX"
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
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
        </section>
      </div>
    </main>
  );
}
