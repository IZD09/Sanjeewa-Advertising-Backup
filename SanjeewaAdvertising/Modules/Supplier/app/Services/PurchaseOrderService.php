<?php

namespace Modules\Supplier\Services;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Modules\Core\Support\MobileNumberHelper;
use Modules\Supplier\Models\PurchaseOrder;
use Modules\Supplier\Models\PurchaseOrderItem;
use Modules\Supplier\Models\PurchaseOrderStatus;
use Modules\Supplier\Models\Supplier;

class PurchaseOrderService
{
    /**
     * Build the query for purchase orders.
     *
     * @param  array<string, mixed>  $filters
     * @return Builder<PurchaseOrder>
     */
    public function buildQuery(array $filters = []): Builder
    {
        $query = PurchaseOrder::query()
            ->with(['supplier', 'items.stockItem.stockUnit', 'grns', 'status'])
            ->withCount('items');

        $search = trim((string) ($filters['search'] ?? $filters['q'] ?? ''));
        if ($search !== '') {
            $numericId = preg_replace('/\D+/', '', $search);
            $query->where(function (Builder $q) use ($search, $numericId) {
                if ($numericId !== '') {
                    $q->where('id', (int) $numericId);
                }

                $q->orWhereHas('supplier', function (Builder $sq) use ($search) {
                    $sq->where('name', 'like', "%{$search}%");
                    MobileNumberHelper::orWhereMobileLike($sq, 'mobile', $search);
                })->orWhereHas('items.stockItem', function (Builder $iq) use ($search) {
                    $iq->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%");
                });
            });
        }

        if (! empty($filters['suppliers_id'])) {
            $query->where('suppliers_id', (int) $filters['suppliers_id']);
        } elseif (! empty($filters['supplier']) && strcasecmp((string) $filters['supplier'], 'ALL') !== 0) {
            $supplierName = trim((string) $filters['supplier']);
            $query->whereHas('supplier', function (Builder $q) use ($supplierName) {
                $q->where('name', $supplierName);
            });
        }

        $statusFilter = (string) ($filters['status'] ?? 'ALL');
        if ($statusFilter !== '' && strcasecmp($statusFilter, 'ALL') !== 0) {
            if (strcasecmp($statusFilter, 'Completed') === 0) {
                $query->whereHas('items')
                    ->whereNotExists(function ($sub) {
                        $sub->select(DB::raw(1))
                            ->from('purchase_order_items')
                            ->whereColumn('purchase_order_items.purchase_orders_id', 'purchase_orders.id')
                            ->whereColumn('purchase_order_items.qty_received', '<', 'purchase_order_items.qty_ordered');
                    });
            } elseif (strcasecmp($statusFilter, 'Pending') === 0) {
                $query->whereDoesntHave('grns')
                    ->whereNotExists(function ($sub) {
                        $sub->select(DB::raw(1))
                            ->from('purchase_order_items')
                            ->whereColumn('purchase_order_items.purchase_orders_id', 'purchase_orders.id')
                            ->where('purchase_order_items.qty_received', '>', 0);
                    });
            } elseif (strcasecmp($statusFilter, 'Partial') === 0) {
                $query->where(function (Builder $q) {
                    $q->whereHas('grns')
                        ->orWhereExists(function ($sub) {
                            $sub->select(DB::raw(1))
                                ->from('purchase_order_items')
                                ->whereColumn('purchase_order_items.purchase_orders_id', 'purchase_orders.id')
                                ->where('purchase_order_items.qty_received', '>', 0);
                        });
                })->whereExists(function ($sub) {
                    $sub->select(DB::raw(1))
                        ->from('purchase_order_items')
                        ->whereColumn('purchase_order_items.purchase_orders_id', 'purchase_orders.id')
                        ->whereColumn('purchase_order_items.qty_received', '<', 'purchase_order_items.qty_ordered');
                });
            }
        }

        if (! empty($filters['from_date'])) {
            $query->whereDate('add_date', '>=', $filters['from_date']);
        }

        if (! empty($filters['to_date'])) {
            $query->whereDate('add_date', '<=', $filters['to_date']);
        }

        return $query->orderByDesc('id');
    }

    /**
     * Retrieve all purchase orders from database.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, PurchaseOrder>
     */
    public function getAllPurchaseOrders(array $filters = []): Collection
    {
        return $this->buildQuery($filters)->get();
    }

    /**
     * Retrieve paginated purchase orders from database.
     *
     * @param  array<string, mixed>  $filters
     */
    public function getPurchaseOrders(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $perPage = max(1, min(250, $perPage));
        $page = isset($filters['page']) ? max(1, (int) $filters['page']) : null;

        return $this->buildQuery($filters)->paginate($perPage, ['*'], 'page', $page);
    }

    /**
     * Find a purchase order by ID with relations.
     */
    public function getPurchaseOrderById(int $id): ?PurchaseOrder
    {
        return PurchaseOrder::query()
            ->with(['supplier', 'items.stockItem', 'grns'])
            ->withCount('items')
            ->find($id);
    }

    /**
     * Create a new purchase order with line items.
     *
     * @param  array<string, mixed>  $data
     */
    public function createPurchaseOrder(array $data): PurchaseOrder
    {
        return DB::transaction(function () use ($data) {
            $supplierId = ! empty($data['suppliers_id']) ? (int) $data['suppliers_id'] : null;

            if (! $supplierId && ! empty($data['supplier_name'])) {
                $supplier = Supplier::firstOrCreate(
                    ['name' => trim((string) $data['supplier_name'])],
                    [
                        'mobile' => $data['supplier_contact'] ?? '077 000 0000',
                        'email' => $data['supplier_email'] ?? ('supplier_' . uniqid() . '@example.com'),
                    ]
                );
                $supplierId = $supplier->id;
            }

            if (! $supplierId) {
                throw new \InvalidArgumentException('A valid supplier ID or supplier name is required to create a purchase order.');
            }

            $statusId = isset($data['purchase_orders_status_id'])
                ? (int) $data['purchase_orders_status_id']
                : PurchaseOrderStatus::STATUS_PENDING;

            $notes = $data['notes'] ?? $data['remarks'] ?? null;

            $po = PurchaseOrder::create([
                'suppliers_id' => $supplierId,
                'add_date' => ! empty($data['add_date']) ? $data['add_date'] : now(),
                'purchase_orders_status_id' => $statusId,
                'notes' => $notes ? mb_substr(trim((string) $notes), 0, 255) : null,
            ]);

            if (! empty($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $item) {
                    $stockItemId = (int) ($item['stock_items_id'] ?? $item['id'] ?? 0);
                    if ($stockItemId <= 0) {
                        continue;
                    }

                    PurchaseOrderItem::create([
                        'purchase_orders_id' => $po->id,
                        'stock_items_id' => $stockItemId,
                        'unit_cost' => (float) ($item['unit_cost'] ?? 0),
                        'qty_ordered' => round((float) ($item['qty_ordered'] ?? $item['qty'] ?? 1), 3),
                        'qty_received' => round((float) ($item['qty_received'] ?? 0), 3),
                    ]);
                }
            }

            return $this->getPurchaseOrderById($po->id) ?? $po;
        });
    }

    /**
     * Synchronize and persist the status of a purchase order based on received quantities.
     */
    public function syncPurchaseOrderStatus(int $poId): void
    {
        $totals = DB::table('purchase_order_items')
            ->where('purchase_orders_id', $poId)
            ->selectRaw('COALESCE(SUM(qty_ordered), 0) as total_ordered, COALESCE(SUM(qty_received), 0) as total_received')
            ->first();

        $ordered = round((float) ($totals->total_ordered ?? 0), 3);
        $received = round((float) ($totals->total_received ?? 0), 3);

        $hasUnfinishedItems = DB::table('purchase_order_items')
            ->where('purchase_orders_id', $poId)
            ->whereColumn('qty_received', '<', 'qty_ordered')
            ->exists();

        if ($ordered > 0 && $received >= $ordered && ! $hasUnfinishedItems) {
            $statusId = PurchaseOrderStatus::STATUS_COMPLETED;
        } elseif ($received > 0) {
            $statusId = PurchaseOrderStatus::STATUS_PARTIAL;
        } else {
            $statusId = PurchaseOrderStatus::STATUS_PENDING;
        }

        DB::table('purchase_orders')
            ->where('id', $poId)
            ->update(['purchase_orders_status_id' => $statusId]);
    }

    /**
     * Update an existing purchase order.
     *
     * @param  array<string, mixed>  $data
     */
    public function updatePurchaseOrder(PurchaseOrder $purchaseOrder, array $data): PurchaseOrder
    {
        $attributes = [];

        if (isset($data['suppliers_id'])) {
            $attributes['suppliers_id'] = (int) $data['suppliers_id'];
        }
        if (isset($data['add_date'])) {
            $attributes['add_date'] = $data['add_date'];
        }
        if (! empty($data['status'])) {
            $resolvedId = PurchaseOrderStatus::getIdForStatus($data['status']);
            if ($resolvedId) {
                $attributes['purchase_orders_status_id'] = $resolvedId;
            }
        } elseif (isset($data['purchase_orders_status_id'])) {
            $attributes['purchase_orders_status_id'] = (int) $data['purchase_orders_status_id'];
        }
        if (array_key_exists('notes', $data)) {
            $attributes['notes'] = $data['notes'];
        }

        $purchaseOrder->update($attributes);

        return $this->getPurchaseOrderById($purchaseOrder->id) ?? $purchaseOrder;
    }

    /**
     * Delete a purchase order.
     */
    public function deletePurchaseOrder(PurchaseOrder $purchaseOrder): bool
    {
        return DB::transaction(function () use ($purchaseOrder) {
            $purchaseOrder->items()->delete();
            $purchaseOrder->grns()->detach();

            return (bool) $purchaseOrder->delete();
        });
    }

    /**
     * Add a line item to a purchase order.
     *
     * @param  array<string, mixed>  $itemData
     */
    public function addItem(PurchaseOrder $purchaseOrder, array $itemData): PurchaseOrderItem
    {
        return PurchaseOrderItem::create([
            'purchase_orders_id' => $purchaseOrder->id,
            'stock_items_id' => (int) $itemData['stock_items_id'],
            'unit_cost' => (float) ($itemData['unit_cost'] ?? 0),
            'qty_ordered' => round((float) ($itemData['qty_ordered'] ?? 1), 3),
            'qty_received' => round((float) ($itemData['qty_received'] ?? 0), 3),
        ]);
    }

    /**
     * Retrieve Purchase Orders database records, pagination, and KPIs for UI views.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function getPurchaseOrdersData(array $filters = []): array
    {
        $perPage = isset($filters['per_page']) ? max(1, min(100, (int) $filters['per_page'])) : 20;
        $paginator = $this->getPurchaseOrders($filters, $perPage);

        $orders = collect($paginator->items())
            ->map(fn (PurchaseOrder $po) => $this->formatPurchaseOrderRecord($po))
            ->values()
            ->all();

        $statusRows = PurchaseOrder::query()
            ->leftJoin('purchase_orders_status', 'purchase_orders.purchase_orders_status_id', '=', 'purchase_orders_status.id')
            ->selectRaw("
                COUNT(*) as total_count,
                SUM(CASE WHEN purchase_orders_status.purchase_orders_status = 'Pending' THEN 1 ELSE 0 END) as pending_count,
                SUM(CASE WHEN purchase_orders_status.purchase_orders_status = 'Partial' THEN 1 ELSE 0 END) as partial_count,
                SUM(CASE WHEN purchase_orders_status.purchase_orders_status = 'Completed' THEN 1 ELSE 0 END) as completed_count
            ")
            ->first();

        $totalEstimatedValue = (float) DB::table('purchase_order_items')
            ->selectRaw('COALESCE(SUM(qty_ordered * unit_cost), 0) as total_value')
            ->value('total_value');

        $pendingCount = (int) ($statusRows->pending_count ?? 0);
        $partialCount = (int) ($statusRows->partial_count ?? 0);
        $kpis = [
            'total' => (int) ($statusRows->total_count ?? 0),
            'pending' => $pendingCount,
            'partial' => $partialCount,
            'completed' => (int) ($statusRows->completed_count ?? 0),
            'open' => $pendingCount + $partialCount,
            'total_value' => $totalEstimatedValue,
        ];

        $suppliers = Supplier::query()
            ->orderBy('name')
            ->get(['id', 'name', 'mobile', 'status'])
            ->map(fn (Supplier $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'mobile' => $s->mobile,
                'status' => $s->status ?? 'Active',
            ])
            ->values()
            ->all();

        $statuses = PurchaseOrderStatus::query()
            ->orderBy('id')
            ->pluck('purchase_orders_status')
            ->filter()
            ->values()
            ->all();

        return [
            'purchase_orders' => $orders,
            'orders' => $orders,
            'suppliers' => $suppliers,
            'statuses' => $statuses,
            'kpis' => $kpis,
            'pagination' => [
                'total' => $paginator->total(),
                'per_page' => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
        ];
    }

    /**
     * Format a PurchaseOrder Eloquent model into the UI array representation.
     *
     * @return array<string, mixed>
     */
    public function formatPurchaseOrderRecord(PurchaseOrder $po): array
    {
        $items = [];
        $totalAmount = 0.0;
        $totalOrdered = 0;
        $totalReceived = 0;

        foreach ($po->items as $item) {
            $qtyOrdered = round((float) $item->qty_ordered, 3);
            $qtyReceived = round((float) $item->qty_received, 3);
            $unitCost = (float) $item->unit_cost;
            $itemTotal = $qtyOrdered * $unitCost;

            $totalOrdered += $qtyOrdered;
            $totalReceived += $qtyReceived;
            $totalAmount += $itemTotal;

            $items[] = [
                'item_id' => $item->stockItem?->code ?? ('ITM-' . $item->stock_items_id),
                'stock_items_id' => $item->stock_items_id,
                'item_name' => $item->stockItem?->name ?? ('Item #' . $item->stock_items_id),
                'unit' => $item->stockItem?->stockUnit?->unit ?? $item->stockItem?->stockUnit?->symble ?? 'Units',
                'qty_ordered' => $qtyOrdered,
                'qty_received' => $qtyReceived,
                'unit_cost' => $unitCost,
                'item_total' => $itemTotal,
            ];
        }

        $statusName = $po->status?->purchase_orders_status;

        if (empty($statusName)) {
            if ($totalOrdered > 0 && $totalReceived >= $totalOrdered) {
                $statusName = 'Completed';
            } elseif ($totalReceived > 0 || $po->grns->isNotEmpty()) {
                $statusName = ($totalOrdered === 0) ? 'Completed' : 'Partial';
            } else {
                $statusName = 'Pending';
            }
        }

        $poCode = 'PO-' . str_pad((string) $po->id, 4, '0', STR_PAD_LEFT);
        $orderDate = $po->add_date?->toDateString() ?? '';
        $expectedDate = $po->add_date?->copy()->addDays(7)->toDateString() ?? 'N/A';

        return [
            'id' => $po->id,
            'po_number' => $poCode,
            'order_date' => $orderDate,
            'expected_date' => $expectedDate,
            'suppliers_id' => $po->suppliers_id,
            'supplier_name' => $po->supplier?->name ?? 'Unknown Supplier',
            'supplier_contact' => $po->supplier?->mobile ?? '-',
            'status' => $statusName,
            'purchase_orders_status_id' => $po->purchase_orders_status_id ?? 1,
            'total_amount' => $totalAmount,
            'created_by' => 'Admin User',
            'notes' => $po->notes ?? '',
            'remarks' => $po->notes ?? '',
            'items' => $items,
        ];
    }

    /**
     * Calculate summary metrics / KPIs for Purchase Orders.
     *
     * @param  array<int, array<string, mixed>>  $orders
     * @return array<string, mixed>
     */
    protected function resolvePurchaseOrdersKpis(array $orders): array
    {
        $totalCount = count($orders);
        $pendingCount = 0;
        $partialCount = 0;
        $completedCount = 0;
        $totalEstimatedValue = 0.0;

        foreach ($orders as $order) {
            $totalEstimatedValue += (float) ($order['total_amount'] ?? 0);
            match ($order['status'] ?? '') {
                'Pending' => $pendingCount++,
                'Partial' => $partialCount++,
                'Completed' => $completedCount++,
                default => null,
            };
        }

        return [
            'total' => $totalCount,
            'pending' => $pendingCount,
            'partial' => $partialCount,
            'completed' => $completedCount,
            'open' => $pendingCount + $partialCount,
            'total_value' => $totalEstimatedValue,
        ];
    }
}
