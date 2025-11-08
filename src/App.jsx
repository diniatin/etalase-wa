import React, { useEffect, useState } from "react";

export default function App() {
  const defaultMerchantPhone = "62812XXXXXXXX";
  const defaultPaymentLink = "https://payment.example/your-invoice";

  const sampleProducts = [
    { id: "p1", title: "Stiker Chromo A4", price: 12000, stock: 50, img: "https://via.placeholder.com/360x240?text=Stiker+Chromo" },
    { id: "p2", title: "Stempel Flash Medium", price: 45000, stock: 20, img: "https://via.placeholder.com/360x240?text=Stempel+Flash" },
    { id: "p3", title: "Hangtag Custom", price: 8000, stock: 100, img: "https://via.placeholder.com/360x240?text=Hangtag" },
    { id: "p4", title: "Notebook A5 Custom", price: 15000, stock: 35, img: "https://via.placeholder.com/360x240?text=Blocknote+A5" },
    { id: "p5", title: "Stiker Vinyl Putih", price: 5000, stock: 200, img: "https://via.placeholder.com/360x240?text=Vinyl+Putih" },
    { id: "p6", title: "Karet Stempel Flash", price: 7000, stock: 80, img: "https://via.placeholder.com/360x240?text=Karet+Stempel" },
    { id: "p7", title: "Stiker Decal Cermin", price: 20000, stock: 40, img: "https://via.placeholder.com/360x240?text=Decal+Cermin" },
    { id: "p8", title: "Cetak Flyer Artpaper", price: 2500, stock: 500, img: "https://via.placeholder.com/360x240?text=Flyer" }
  ];

  const [products, setProducts] = useState(() => {
    try {
      const raw = localStorage.getItem("etalase_products_v1");
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return sampleProducts;
  });
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem("etalase_cart_v1");
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  });
  const [merchantPhone, setMerchantPhone] = useState(() => localStorage.getItem("etalase_phone_v1") || defaultMerchantPhone);
  const [paymentLink, setPaymentLink] = useState(() => localStorage.getItem("etalase_payment_v1") || defaultPaymentLink);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => localStorage.setItem("etalase_products_v1", JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem("etalase_cart_v1", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("etalase_phone_v1", merchantPhone), [merchantPhone]);
  useEffect(() => localStorage.setItem("etalase_payment_v1", paymentLink), [paymentLink]);

  function addToCart(productId, qty = 1) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    setCart((c) => {
      const current = c[productId] || 0;
      const next = Math.min(product.stock, current + qty);
      return { ...c, [productId]: next };
    });
  }
  function changeQty(productId, qty) {
    if (qty <= 0) {
      const copy = { ...cart };
      delete copy[productId];
      setCart(copy);
      return;
    }
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    qty = Math.min(qty, product.stock);
    setCart((c) => ({ ...c, [productId]: qty }));
  }

  function clearCart() {
    setCart({});
  }

  function cartItems() {
    return Object.entries(cart).map(([id, qty]) => {
      const p = products.find((x) => x.id === id);
      return { ...p, qty };
    });
  }

  function cartTotal() {
    return cartItems().reduce((s, it) => s + it.price * it.qty, 0);
  }

  function buildWhatsAppMessage(buyerName = "[Nama Pembeli]", note = "") {
    const lines = [];
    lines.push("Order dari website etalase:");
    lines.push(`Nama: ${buyerName}`);
    lines.push("—");
    cartItems().forEach((it) => {
      lines.push(`- ${it.title} x${it.qty} = Rp ${formatRupiah(it.price * it.qty)}`);
    });
    lines.push("—");
    lines.push(`Subtotal: Rp ${formatRupiah(cartTotal())}`);
    if (note) lines.push(`Catatan: ${note}`);
    lines.push("");
    lines.push("Silakan kirim link pembayaran berikut setelah konfirmasi:");
    lines.push(paymentLink || "[tambahkan link pembayaran di Edit Mode]");
    lines.push("");
    lines.push("Terima kasih —");

    return lines.join("\n");
  }

  function openWhatsApp(buyerName = "") {
    if (!merchantPhone || merchantPhone.includes("X")) {
      alert("Nomor WhatsApp merchant belum diset. Buka Edit Mode dan isi 'merchant phone' terlebih dahulu.");
      return;
    }
    const msg = buildWhatsAppMessage(buyerName);
    const encoded = encodeURIComponent(msg);
    const url = `https://wa.me/${merchantPhone}?text=${encoded}`;
    window.open(url, "_blank");
  }

  function formatRupiah(num) {
    try {
      return Number(num).toLocaleString("id-ID");
    } catch (e) {
      return num;
    }
  }

  function updateProductField(id, field, value) {
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Etalase Online (Order via WhatsApp)</h1>
            <p className="text-sm text-gray-600">Prototype: klik produk untuk masukkan ke keranjang → Checkout ke WhatsApp</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-700">Merchant: <span className="font-medium">{merchantPhone}</span></div>
            <button
              onClick={() => setEditMode((s) => !s)}
              className="px-3 py-1 rounded-md bg-white border text-sm shadow-sm"
            >
              {editMode ? "Exit Edit" : "Edit Mode"}
            </button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((p) => (
                <article key={p.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <img src={p.img} alt={p.title} className="w-full h-44 object-cover" />
                  <div className="p-4">
                    <h3 className="font-semibold">{p.title}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="text-lg font-medium">Rp {formatRupiah(p.price)}</div>
                      <div className="text-sm text-gray-500">Stok: {p.stock}</div>
                    </div>

                    {!editMode ? (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => addToCart(p.id, 1)}
                          className="flex-1 px-3 py-2 rounded-md bg-sky-600 text-white text-sm"
                        >Tambah ke Keranjang</button>
                        <button
                          onClick={() => addToCart(p.id, 5)}
                          className="px-3 py-2 rounded-md bg-white border text-sm"
                        >+5</button>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <label className="text-xs text-gray-600">Harga</label>
                        <input
                          type="number"
                          value={p.price}
                          onChange={(e) => updateProductField(p.id, "price", Number(e.target.value))}
                          className="col-span-2 rounded-md border p-1 text-sm"
                        />

                        <label className="text-xs text-gray-600">Stok</label>
                        <input
                          type="number"
                          value={p.stock}
                          onChange={(e) => updateProductField(p.id, "stock", Number(e.target.value))}
                          className="col-span-2 rounded-md border p-1 text-sm"
                        />

                        <label className="text-xs text-gray-600">Gambar URL</label>
                        <input
                          type="text"
                          value={p.img}
                          onChange={(e) => updateProductField(p.id, "img", e.target.value)}
                          className="col-span-2 rounded-md border p-1 text-sm"
                        />
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold">Keranjang</h2>

            <div className="mt-3 space-y-3 max-h-64 overflow-auto">
              {cartItems().length === 0 && <div className="text-sm text-gray-500">Keranjang kosong</div>}
              {cartItems().map((it) => (
                <div key={it.id} className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{it.title}</div>
                    <div className="text-xs text-gray-500">Rp {formatRupiah(it.price)} • Stok {it.stock}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={1}
                      max={it.stock}
                      value={it.qty}
                      onChange={(e) => changeQty(it.id, Number(e.target.value))}
                      className="w-16 rounded-md border p-1 text-center text-sm"
                    />
                    <div className="w-20 text-right font-medium">Rp {formatRupiah(it.price * it.qty)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t pt-4">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div>Subtotal</div>
                <div className="font-semibold">Rp {formatRupiah(cartTotal())}</div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => openWhatsApp()}
                  className="col-span-2 px-3 py-2 rounded-md bg-green-600 text-white font-medium"
                >
                  Checkout via WhatsApp
                </button>

                <button onClick={() => clearCart()} className="px-3 py-2 rounded-md bg-white border">Kosongkan</button>

                <button
                  onClick={() => {
                    const preview = buildWhatsAppMessage("[Nama Pembeli]");
                    alert(preview);
                  }}
                  className="px-3 py-2 rounded-md bg-white border text-xs"
                >Preview Pesan WA</button>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                Setelah checkout, kamu akan mendapat chat WhatsApp yang berisi data order (subtotal + list). Kamu bisa langsung membalas chat tersebut dan mengirim link pembayaran.
              </div>

              {editMode && (
                <div className="mt-4 pt-3 border-t">
                  <h3 className="font-medium text-sm">Pengaturan (Edit Mode)</h3>
                  <label className="text-xs text-gray-600 mt-2">Nomor WA merchant (contoh: 62812...)</label>
                  <input
                    type="text"
                    value={merchantPhone}
                    onChange={(e) => setMerchantPhone(e.target.value)}
                    className="w-full rounded-md border p-1 mt-1 text-sm"
                  />

                  <label className="text-xs text-gray-600 mt-2">Link pembayaran default</label>
                  <input
                    type="text"
                    value={paymentLink}
                    onChange={(e) => setPaymentLink(e.target.value)}
                    className="w-full rounded-md border p-1 mt-1 text-sm"
                  />

                  <div className="mt-2 text-xs text-gray-500">
                    Perubahan disimpan di browser (localStorage). Untuk go-live, ganti defaultMerchantPhone di konfigurasi atau masukkan di sini.
                  </div>
                </div>
              )}

            </div>
          </aside>
        </main>

        <footer className="mt-8 text-sm text-gray-600">
          Tips: Untuk integrasi produksi — gunakan domain sendiri, dan host di Netlify/Vercel/Cloudflare Pages. Jika mau, saya bisa bantu buatkan versi HTML+JS jika tidak memakai React.
        </footer>
      </div>
    </div>
  );
}
