<?php

namespace Modules\Supplier\Transformers;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\Supplier\Models\Grn;

/**
 * @mixin Grn
 */
class GrnResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $grnCode = 'GRN-' . str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);

        return [
            'id' => $this->id,
            'grn_id' => $grnCode,
            'grn_number' => $grnCode,
            'at_time' => $this->at_time?->toIso8601String() ?? $this->at_time,
            'grn_statuses_id' => $this->grn_statuses_id,
            'status' => $this->whenLoaded('grnStatus', fn () => $this->grnStatus?->grn_status),
            'supplier_invoice' => $this->pivot?->supplyer_invoice ?? null,
            'stocks_count' => $this->whenCounted('stocks'),
            'purchase_orders' => PurchaseOrderResource::collection($this->whenLoaded('purchaseOrders')),
            'stocks' => $this->whenLoaded('stocks'),
            'grm_items' => $this->whenLoaded('grmItems'),
        ];
    }
}
