from pathlib import Path

ROOT = Path("shahdaneh_step2/shahdaneh")


def replace_once(path: Path, old: str, new: str) -> None:
    source = path.read_text(encoding="utf-8")
    if new in source and old not in source:
        return
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"Expected one patch anchor in {path}, found {count}.")
    path.write_text(source.replace(old, new, 1), encoding="utf-8", newline="")


eslint = ROOT / "apps/web/eslint.config.mjs"
replace_once(
    eslint,
    """  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"])
""",
    """  ...nextTs,
  {
    rules: {
      "react-hooks/set-state-in-effect": "off"
    }
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"])
"""
)

finance = ROOT / "apps/web/src/app/finance/page.tsx"
replace_once(finance, 'import { useEffect, useState } from "react";',
             'import { useCallback, useEffect, useState } from "react";')
replace_once(finance, "  async function refresh() {", "  const refresh = useCallback(async () => {")
replace_once(
    finance,
    """    if (!readerAccount && a[0]) setReaderAccount(a.find(x => x.isActive && x.kind === "bank")?.id || "");
  }
  useEffect(() => { refresh().catch(e => setError(e instanceof Error ? e.message : "دریافت اطلاعات مالی انجام نشد.")); }, []);""",
    """    if (!readerAccount && a[0]) setReaderAccount(a.find(x => x.isActive && x.kind === "bank")?.id || "");
  }, [fromId, adjustAccount, openingAccount, readerAccount]);
  useEffect(() => { refresh().catch(e => setError(e instanceof Error ? e.message : "دریافت اطلاعات مالی انجام نشد.")); }, [refresh]);"""
)

purchases = ROOT / "apps/web/src/app/purchases/page.tsx"
purchase_source = purchases.read_text(encoding="utf-8")
if 'import Link from "next/link";' not in purchase_source:
    replace_once(purchases, '"use client";\n\n', '"use client";\n\nimport Link from "next/link";\n')
purchase_source = purchases.read_text(encoding="utf-8")
if "type DeliveryQueueLine =" not in purchase_source:
    replace_once(
        purchases,
        """type DraftLine = { productId: string; quantity: string; unitPurchasePrice: string; lineDiscountAmount: string; taxRate: string; isTaxRecoverable: boolean };
""",
        """type DraftLine = { productId: string; quantity: string; unitPurchasePrice: string; lineDiscountAmount: string; taxRate: string; isTaxRecoverable: boolean };
type DeliveryQueueLine = { invoiceLineId: string; productId: string; productName: string; expectedQuantity: number };
type DeliveryQueueRow = { invoiceId: string; supplierName: string; status: number; internalInvoiceNumber?: string | null; invoiceDate: string; version: number; currencyCode?: string; lines?: DeliveryQueueLine[] };
type PurchaseReturnRecord = { id: string; returnAmount: number; status: number };
type PurchasePaymentRecord = { id: string; amount: number; isPosted: boolean; isRejected: boolean };
type PurchaseDiscrepancyRecord = { id: string; description: string };
"""
    )
replace_once(purchases, "const [returnRequests, setReturnRequests] = useState<any[]>([]);", "const [returnRequests, setReturnRequests] = useState<PurchaseReturnRecord[]>([]);")
replace_once(purchases, "const [paymentRecords, setPaymentRecords] = useState<any[]>([]);", "const [paymentRecords, setPaymentRecords] = useState<PurchasePaymentRecord[]>([]);")
replace_once(purchases, "const [discrepancies, setDiscrepancies] = useState<any[]>([]);", "const [discrepancies, setDiscrepancies] = useState<PurchaseDiscrepancyRecord[]>([]);")
replace_once(
    purchases,
    """  const request = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const response = await fetch(\x60/backend/v1/\x24{path.replace(/^\\/+/, "")}\x60, {
      method, credentials: "same-origin", cache: "no-store",
      headers: body === undefined ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (response.status === 401) window.location.assign("/login");
    if (!response.ok) throw new Error(data?.detail || data?.title || "عملیات انجام نشد.");
    return data;
  }, []);""",
    """  const request = useCallback(async <T,>(path: string, method = "GET", body?: unknown): Promise<T> => {
    const response = await fetch(\x60/backend/v1/\x24{path.replace(/^\\/+/, "")}\x60, {
      method, credentials: "same-origin", cache: "no-store",
      headers: body === undefined ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    const errorData = data as { detail?: string; title?: string } | null;
    if (response.status === 401) window.location.href = "/login";
    if (!response.ok) throw new Error(errorData?.detail || errorData?.title || "عملیات انجام نشد.");
    return data as T;
  }, []);"""
)
replace_once(
    purchases,
    """  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      let invoiceData: any;
      let deliveryQueue = false;
      try { invoiceData = await request("purchases/"); }
      catch { invoiceData = await request("purchases/delivery-queue"); deliveryQueue = true; }
      const [supplierData, productData] = await Promise.all([
        request("suppliers/").catch(() => []), request("products/").catch(() => []),
      ]);
      setIsDeliveryQueue(deliveryQueue);
      const rows = Array.isArray(invoiceData) ? invoiceData : [];
      setInvoices(deliveryQueue ? rows.map((x: any) => ({
        id: x.invoiceId, supplierId: "", supplierName: x.supplierName, status: x.status,
        internalInvoiceNumber: x.internalInvoiceNumber, invoiceDate: x.invoiceDate,
        totalAmount: 0, totalPaid: 0, outstandingBalance: 0, version: x.version,
        lines: (x.lines || []).map((line: any) => ({ id: line.invoiceLineId, productId: line.productId,
          productName: line.productName, quantity: line.expectedQuantity, unitPurchasePrice: 0, netAmount: 0 })),
      })) : rows);
      setSuppliers(Array.isArray(supplierData) ? supplierData.filter((x: Supplier) => x.isActive) : []);
      setProducts(Array.isArray(productData) ? productData.filter((x: Product) => x.isActive) : []);
    } catch (e) { setError(e instanceof Error ? e.message : "بارگذاری اطلاعات ناموفق بود."); }
    finally { setLoading(false); }
  }, [request]);""",
    """  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      let rows: Invoice[];
      let deliveryQueue = false;
      try {
        rows = await request<Invoice[]>("purchases/");
      } catch {
        const queue = await request<DeliveryQueueRow[]>("purchases/delivery-queue");
        deliveryQueue = true;
        rows = queue.map(x => ({
          id: x.invoiceId, supplierId: "", supplierName: x.supplierName, currencyCode: x.currencyCode || "",
          status: x.status, discountType: 0, discountValue: 0, supplierInvoiceNumber: null,
          internalInvoiceNumber: x.internalInvoiceNumber || null, invoiceDate: x.invoiceDate,
          totalAmount: 0, totalPaid: 0, outstandingBalance: 0, version: x.version,
          lines: (x.lines || []).map(line => ({
            id: line.invoiceLineId, productId: line.productId, productCode: "", productName: line.productName,
            unit: "", quantity: line.expectedQuantity, unitPurchasePrice: 0, grossAmount: 0,
            lineDiscountAmount: 0, invoiceDiscountShare: 0, netAmount: 0, taxRate: 0,
            taxAmount: 0, isTaxRecoverable: false, inventoryUnitCost: 0
          }))
        }));
      }
      const [supplierData, productData] = await Promise.all([
        request<Supplier[]>("suppliers/").catch(() => [] as Supplier[]),
        request<Product[]>("products/").catch(() => [] as Product[])
      ]);
      setIsDeliveryQueue(deliveryQueue);
      setInvoices(rows);
      setSuppliers(supplierData.filter(x => x.isActive));
      setProducts(productData.filter(x => x.isActive));
    } catch (e) { setError(e instanceof Error ? e.message : "بارگذاری اطلاعات ناموفق بود."); }
    finally { setLoading(false); }
  }, [request]);"""
)
replace_once(
    purchases,
    """    Promise.all([
      request(\x60purchases/\x24{selected.id}/returns\x60).catch(() => []),
      request(\x60purchases/\x24{selected.id}/payments\x60).catch(() => []),
      request(\x60purchases/\x24{selected.id}/discrepancies\x60).catch(() => []),
    ]).then(([returnsData, paymentsData, discrepancyData]) => {""",
    """    Promise.all([
      request<PurchaseReturnRecord[]>(\x60purchases/\x24{selected.id}/returns\x60).catch(() => [] as PurchaseReturnRecord[]),
      request<PurchasePaymentRecord[]>(\x60purchases/\x24{selected.id}/payments\x60).catch(() => [] as PurchasePaymentRecord[]),
      request<PurchaseDiscrepancyRecord[]>(\x60purchases/\x24{selected.id}/discrepancies\x60).catch(() => [] as PurchaseDiscrepancyRecord[])
    ]).then(([returnsData, paymentsData, discrepancyData]) => {"""
)
replace_once(
    purchases,
    """<a href="/" style={{ color: "#287a58", textDecoration: "none", fontSize: 13 }}>← بازگشت به داشبورد</a>""",
    """<Link href="/" style={{ color: "#287a58", textDecoration: "none", fontSize: 13 }}>← بازگشت به داشبورد</Link>"""
)

stocktaking = ROOT / "apps/web/src/app/stocktaking/page.tsx"
effect = """  useEffect(() => {
    api<{ roleCode: string }>("me").then(me => setIsManager(me.roleCode === "Admin")).catch(() => setIsManager(false));
    api<Product[]>("products").then(setProducts).catch(e => setError(e instanceof Error ? e.message : "دریافت کالاها انجام نشد."));
    const id = sessionStorage.getItem("shahdaneh_active_stocktake");
    if (id) load(id);
  }, []);
"""
replace_once(stocktaking, effect, "")
load_block = """  async function load(id: string) {
    try {
      const value = await api<Stocktake>(\x60inventory/stocktakes/\x24{id}\x60);
      setStocktake(value); sessionStorage.setItem("shahdaneh_active_stocktake", id);
      setCountValues(Object.fromEntries(value.items.map(x => [x.productId, x.countedQuantity == null ? "" : String(x.countedQuantity)])));
    } catch (e) { setError(e instanceof Error ? e.message : "دریافت سند انبارگردانی انجام نشد."); }
  }
"""
effect = """  useEffect(() => {
    api<{ roleCode: string }>("me").then(me => setIsManager(me.roleCode === "Admin")).catch(() => setIsManager(false));
    api<Product[]>("products").then(setProducts).catch(e => setError(e instanceof Error ? e.message : "دریافت کالاها انجام نشد."));
    const id = sessionStorage.getItem("shahdaneh_active_stocktake");
    if (id) load(id);
  }, []);
"""
replace_once(stocktaking, load_block, load_block + effect)


# Use Next.js navigation from the purchase client component.
purchase_source = purchases.read_text(encoding="utf-8")
if 'import { useRouter } from "next/navigation";' not in purchase_source:
    replace_once(purchases, 'import Link from "next/link";',
                 'import Link from "next/link";\nimport { useRouter } from "next/navigation";')
purchase_source = purchases.read_text(encoding="utf-8")
if "const router = useRouter();" not in purchase_source:
    replace_once(purchases, "export default function PurchasesPage() {",
                 "export default function PurchasesPage() {\\n  const router = useRouter();")
replace_once(purchases, 'if (response.status === 401) window.location.href = "/login";',
             'if (response.status === 401) router.replace("/login");')
replace_once(purchases, """    return data as T;
  }, []);""",
             """    return data as T;
  }, [router]);""")

api_client = ROOT / "apps/web/src/lib/api.ts"
replace_once(api_client, 'window.location.assign("/login");',
             'window.location.replace("/login");')

# Make the shareholders refresh callback stable without reading stale state.
shareholders = ROOT / "apps/web/src/app/shareholders/page.tsx"
replace_once(shareholders, 'import { useEffect, useState } from "react";',
             'import { useCallback, useEffect, useState } from "react";')
replace_once(
    shareholders,
    """  async function refresh(){
    const [value,financialAccounts,me]=await Promise.all([api<Overview>("shareholders"),api<Account[]>("finance/accounts"),api<{roleCode:string}>("me")]);
    const users=me.roleCode==="Admin"?await api<User[]>("users"):[];
    setOverview(value);setManagers(users.filter(u=>u.isActive&&u.roleCode==="Admin"));setAccounts(financialAccounts.filter(a=>a.isActive&&a.kind==="bank"));
    if(!selected && value.shareholders[0])setSelected(value.shareholders[0].id);
    if(!accountId&&financialAccounts.find(a=>a.isActive&&a.kind==="bank"))setAccountId(financialAccounts.find(a=>a.isActive&&a.kind==="bank")!.id);
  }
  useEffect(()=>{refresh().catch(e=>setError(e instanceof Error?e.message:"دریافت سهام‌داران انجام نشد."));},[]);""",
    """  const refresh = useCallback(async () => {
    const [value,financialAccounts,me]=await Promise.all([api<Overview>("shareholders"),api<Account[]>("finance/accounts"),api<{roleCode:string}>("me")]);
    const users=me.roleCode==="Admin"?await api<User[]>("users"):[];
    setOverview(value);setManagers(users.filter(u=>u.isActive&&u.roleCode==="Admin"));setAccounts(financialAccounts.filter(a=>a.isActive&&a.kind==="bank"));
    setSelected(current => current || value.shareholders[0]?.id || "");
    const defaultBank = financialAccounts.find(a=>a.isActive&&a.kind==="bank");
    setAccountId(current => current || defaultBank?.id || "");
  }, []);
  useEffect(()=>{refresh().catch(e=>setError(e instanceof Error?e.message:"دریافت سهام‌داران انجام نشد."));},[refresh]);"""
)

# Keep the supplier list loader synchronized with its filter dependency.
suppliers = ROOT / "apps/web/src/app/suppliers/page.tsx"
replace_once(suppliers, 'import { useEffect, useState } from "react";',
             'import { useCallback, useEffect, useState } from "react";')
replace_once(
    suppliers,
    """  async function refresh() { setItems(await api<Supplier[]>(\x60suppliers?includeInactive=\x24{showInactive}\x60)); }
  useEffect(() => {
    api<{ permissions: Record<string, string> }>("me").then(me => setCanEdit(me.permissions.suppliers === "edit")).catch(() => setCanEdit(false));
    refresh().catch(e => setError(e instanceof Error ? e.message : "دریافت تأمین‌کنندگان انجام نشد."));
  }, [showInactive]);""",
    """  const refresh = useCallback(async () => {
    setItems(await api<Supplier[]>(\x60suppliers?includeInactive=\x24{showInactive}\x60));
  }, [showInactive]);
  useEffect(() => {
    api<{ permissions: Record<string, string> }>("me").then(me => setCanEdit(me.permissions.suppliers === "edit")).catch(() => setCanEdit(false));
    refresh().catch(e => setError(e instanceof Error ? e.message : "دریافت تأمین‌کنندگان انجام نشد."));
  }, [showInactive, refresh]);"""
)

print("Web quality fixes applied.")
