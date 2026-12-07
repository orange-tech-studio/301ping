<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Laravel\Paddle\Transaction;

class BillingController extends Controller
{
    /**
     * Provide the invoices data needed to render the billing page.
     */
    public function invoices(Request $request): JsonResponse
    {
        $invoices = $request->user()->transactions()
            ->whereNotNull('invoice_number')
            ->get()
            ->map(fn (Transaction $transaction) => [
                'id' => $transaction->id,
                'number' => $transaction->invoice_number,
                'date' => $transaction->billed_at?->toFormattedDateString(),
                'status' => $transaction->status,
                'total' => $transaction->total(),
            ]);

        return response()->json([
            'invoices' => $invoices,
        ]);
    }

    public function downloadInvoice(Request $request, string $transaction): RedirectResponse
    {
        $transaction = $request->user()->transactions()->findOrFail($transaction);
        $invoiceUrl = $transaction->invoicePdf();

        abort_if(! $invoiceUrl, 404, 'Invoice PDF is not available.');

        return redirect()->away($invoiceUrl);
    }
}
