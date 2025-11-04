"use client";

import { useParams } from 'next/navigation';
import useSWR from 'swr';
import { Loader2, Printer } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils'; 

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function InvoicePage() {
  const params = useParams();
  const { id } = params;

  const { data, error, isLoading } = useSWR(
    id ? `/api/sales/${id}` : null, // Only fetch if ID is available
    fetcher
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={48} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !data?.success) {
    return <div className="p-10 text-center text-red-500">Error loading invoice. Sale not found.</div>;
  }

  const sale = data.data;
  const profit = (sale.sellingPrice || 0) - (sale.costPrice || 0);

  return (
    <div className="bg-gray-100 min-h-screen p-4 md:p-12">
      {/* Print Button */}
      <div className="max-w-3xl mx-auto mb-4 text-right print:hidden">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
        >
          <Printer size={18} className="mr-2" />
          Print Invoice
        </button>
      </div>

      {/* Invoice Paper */}
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12 print:shadow-none print:p-0">
        <header className="flex justify-between items-center pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Invoice</h1>
            <p className="text-gray-500">
              Invoice #: <span className="font-medium text-gray-700">{sale._id.slice(-8)}</span>
            </p>
          </div>
          <div className="text-right">
            <img src="/mylogo.png" alt="Gadget & Park Logo" className="h-12 w-auto mb-2 float-right" />
            <p className="text-gray-500">Shop 34A, Block-A, Level-4</p>
            <p className="text-gray-500">Jamuna Future Park, Dhaka</p>
            <p className="text-gray-500">gadgetandpark@email.com</p>
          </div>
        </header>

        <section className="my-8 flex justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase">Bill To</h3>
            <p className="text-gray-800 font-medium">Valued Customer</p>
            {/* You can add customer details here later */}
          </div>
          <div className="text-right">
            <h3 className="text-sm font-semibold text-gray-500 uppercase">Sale Date</h3>
            <p className="text-gray-800 font-medium">{formatDate(sale.saleDate)}</p>
          </div>
        </section>

        {/* Items Table */}
        <section>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IMEI</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{sale.model}</div>
                    <div className="text-sm text-gray-500">{sale.storage} / {sale.color}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sale.imei}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">1</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium text-right">
                    {formatCurrency(sale.sellingPrice)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Total Section */}
        <section className="mt-8 flex justify-end">
          <div className="w-full max-w-xs">
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-800">{formatCurrency(sale.sellingPrice)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Tax</span>
              <span className="font-medium text-gray-800">{formatCurrency(0)}</span>
            </div>
            <div className="flex justify-between py-3 border-t-2 border-gray-200">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-lg font-bold text-gray-900">{formatCurrency(sale.sellingPrice)}</span>
            </div>
          </div>
        </section>

        <footer className="mt-12 pt-6 border-t border-gray-200">
          <p className="text-center text-gray-500 text-sm">Thank you for Shopping with us!</p>
        </footer>
      </div>
    </div>
  );
}