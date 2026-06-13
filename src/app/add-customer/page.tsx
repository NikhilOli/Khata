import Link from "next/link";

export default function AddCustomerPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-700">Khata</p>
          <h1 className="text-3xl font-semibold text-slate-950">Add a customer</h1>
          <p className="text-base leading-7 text-slate-600">
            The first step is to add the customer name and phone number. After that, you can record each credit sale or payment for them.
          </p>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-slate-700">
            <p className="font-semibold">Coming next:</p>
            <ul className="mt-3 space-y-2 text-sm leading-6">
              <li>• Simple form for customer name and phone</li>
              <li>• Save the customer and return to the list</li>
              <li>• Keep the workflow easy for phone users</li>
            </ul>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-base font-semibold text-white transition hover:bg-slate-800"
          >
            Back to customer list
          </Link>
        </div>
      </div>
    </main>
  );
}
