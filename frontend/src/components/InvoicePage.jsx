import { useEffect, useRef, useState } from "react";
import { getTransaksiById } from "../api/api";
import { formatRupiah } from "../utils/format";

function formatDate(value) {
  if (!value) return "-";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(parsed);
}

function drawWrappedText(ctx, value, x, y, maxWidth, lineHeight) {
  const words = String(value || "-").split(/\s+/);
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

function roundedRect(ctx, x, y, width, height, radius, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function createInvoiceCanvas(invoice) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1480;

  const ctx = canvas.getContext("2d");
  const blue = "#17354F";
  const blueBell = "#326686";
  const white = "#F8FAF9";
  const lightCyan = "#E8F1F4";
  const dusk = "#657986";
  const border = "#DFE8EA";
  const green = "#2F7A5A";

  ctx.fillStyle = white;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const headerGradient = ctx.createLinearGradient(0, 0, 1200, 260);
  headerGradient.addColorStop(0, blue);
  headerGradient.addColorStop(1, blueBell);
  ctx.fillStyle = headerGradient;
  ctx.fillRect(0, 0, 1200, 275);

  roundedRect(ctx, 74, 70, 112, 112, 28, "rgba(255,255,255,.16)");
  ctx.fillStyle = white;
  ctx.font = "900 42px Arial";
  ctx.fillText("SK", 105, 139);

  ctx.fillStyle = white;
  ctx.font = "800 25px Arial";
  ctx.fillText("SMARTKOS", 220, 91);
  ctx.font = "16px Arial";
  ctx.fillText("BUKTI PEMBAYARAN RESMI", 220, 128);
  ctx.font = "17px Arial";
  drawWrappedText(ctx, invoice.alamatKos || "Sistem Manajemen Kos", 220, 165, 610, 25);

  roundedRect(ctx, 950, 85, 180, 62, 31, "#DCFCE7");
  ctx.fillStyle = green;
  ctx.font = "800 22px Arial";
  ctx.fillText("✓  LUNAS", 990, 124);

  ctx.fillStyle = blue;
  ctx.font = "800 18px Arial";
  ctx.fillText("INVOICE", 76, 350);
  ctx.font = "800 38px Arial";
  ctx.fillText(invoice.idTransaksi || "-", 76, 405);
  ctx.fillStyle = dusk;
  ctx.font = "19px Arial";
  ctx.fillText(`Tagihan ${invoice.idTagihan || "-"}  •  ${invoice.bulanTagihan || "-"}`, 76, 448);

  ctx.textAlign = "right";
  ctx.fillStyle = dusk;
  ctx.font = "15px Arial";
  ctx.fillText("TANGGAL PEMBAYARAN", 1120, 355);
  ctx.fillStyle = blue;
  ctx.font = "700 20px Arial";
  ctx.fillText(formatDate(invoice.tanggalBayar), 1120, 394);
  ctx.textAlign = "left";

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 490);
  ctx.lineTo(1124, 490);
  ctx.stroke();

  roundedRect(ctx, 76, 525, 500, 150, 18, lightCyan);
  roundedRect(ctx, 600, 525, 524, 150, 18, lightCyan);
  ctx.fillStyle = dusk;
  ctx.font = "700 15px Arial";
  ctx.fillText("DITERIMA DARI", 104, 565);
  ctx.fillText("DITERIMA OLEH", 628, 565);
  ctx.fillStyle = blue;
  ctx.font = "700 24px Arial";
  drawWrappedText(ctx, invoice.namaPenghuni, 104, 608, 440, 30);
  drawWrappedText(ctx, invoice.namaPemilik || invoice.namaKos || "Pemilik SmartKos", 628, 608, 460, 30);
  ctx.fillStyle = dusk;
  ctx.font = "17px Arial";
  ctx.fillText(`NIK ${invoice.nikPenghuni || "-"}`, 104, 648);
  ctx.fillText(invoice.namaKos || "SmartKos", 628, 648);

  const tableTop = 725;
  roundedRect(ctx, 76, tableTop, 1048, 58, 12, lightCyan);
  ctx.fillStyle = dusk;
  ctx.font = "800 15px Arial";
  ctx.fillText("DESKRIPSI", 104, tableTop + 36);
  ctx.fillText("PERIODE", 620, tableTop + 36);
  ctx.textAlign = "right";
  ctx.fillText("JUMLAH", 1095, tableTop + 36);
  ctx.textAlign = "left";

  const rows = [
    ["Sewa kamar kos", invoice.bulanTagihan || "-", Number(invoice.nominal || 0)],
  ];
  if (Number(invoice.denda) > 0) rows.push(["Denda keterlambatan", invoice.bulanTagihan || "-", Number(invoice.denda)]);
  if (Number(invoice.diskonDiterapkan) > 0) rows.push(["Diskon pembayaran", "-", -Number(invoice.diskonDiterapkan)]);

  let rowY = tableTop + 112;
  ctx.font = "19px Arial";
  rows.forEach(([description, period, amount], index) => {
    ctx.fillStyle = blue;
    ctx.fillText(description, 104, rowY);
    ctx.fillStyle = dusk;
    ctx.fillText(period, 620, rowY);
    ctx.textAlign = "right";
    ctx.fillStyle = amount < 0 ? green : blue;
    ctx.fillText(`${amount < 0 ? "− " : ""}${formatRupiah(Math.abs(amount))}`, 1095, rowY);
    ctx.textAlign = "left";
    rowY += 62;
    ctx.strokeStyle = "#DCEAF1";
    ctx.beginPath();
    ctx.moveTo(104, rowY - 24);
    ctx.lineTo(1095, rowY - 24);
    ctx.stroke();
  });

  const summaryY = Math.max(rowY + 18, 1010);
  roundedRect(ctx, 76, summaryY, 490, 172, 16, lightCyan);
  ctx.fillStyle = dusk;
  ctx.font = "700 15px Arial";
  ctx.fillText("METODE PEMBAYARAN", 106, summaryY + 45);
  ctx.fillStyle = blue;
  ctx.font = "700 25px Arial";
  ctx.fillText(invoice.metodeBayar || "-", 106, summaryY + 88);
  ctx.fillStyle = dusk;
  ctx.font = "16px Arial";
  ctx.fillText("Transaksi tersimpan pada sistem SmartKos.", 106, summaryY + 126);

  const subtotal = Number(invoice.nominal || 0) + Number(invoice.denda || 0);
  const discount = Number(invoice.diskonDiterapkan || 0);
  const total = Number(invoice.totalBayar || Math.max(subtotal - discount, 0));
  const paid = Number(invoice.jumlahDibayar || total);
  ctx.font = "18px Arial";
  ctx.fillStyle = dusk;
  ctx.fillText("Subtotal + denda", 630, summaryY + 38);
  ctx.textAlign = "right";
  ctx.fillStyle = blue;
  ctx.fillText(formatRupiah(subtotal), 1100, summaryY + 38);
  if (discount > 0) {
    ctx.textAlign = "left";
    ctx.fillStyle = dusk;
    ctx.fillText("Diskon", 630, summaryY + 78);
    ctx.textAlign = "right";
    ctx.fillStyle = green;
    ctx.fillText(`− ${formatRupiah(discount)}`, 1100, summaryY + 78);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = blue;
  ctx.font = "800 19px Arial";
  ctx.fillText("Total tagihan", 630, summaryY + 122);
  ctx.textAlign = "right";
  ctx.fillText(formatRupiah(total), 1100, summaryY + 122);
  roundedRect(ctx, 610, summaryY + 143, 514, 76, 13, blue);
  ctx.textAlign = "left";
  ctx.fillStyle = white;
  ctx.font = "700 18px Arial";
  ctx.fillText("DIBAYARKAN", 640, summaryY + 188);
  ctx.textAlign = "right";
  ctx.font = "800 27px Arial";
  ctx.fillText(formatRupiah(paid), 1095, summaryY + 190);

  const footerY = summaryY + 275;
  ctx.strokeStyle = border;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(76, footerY);
  ctx.lineTo(1124, footerY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = "left";
  ctx.fillStyle = blue;
  ctx.font = "700 19px Arial";
  ctx.fillText("Terima kasih atas pembayaran Anda.", 76, footerY + 48);
  ctx.fillStyle = dusk;
  ctx.font = "16px Arial";
  ctx.fillText("Invoice ini diterbitkan secara elektronik oleh SmartKos.", 76, footerY + 80);
  ctx.textAlign = "right";
  ctx.font = "700 16px Arial";
  ctx.fillStyle = blue;
  ctx.fillText(invoice.idTransaksi || "-", 1124, footerY + 58);

  return canvas;
}

export default function InvoicePage({ transactionId, user, onBack }) {
  const invoiceRef = useRef(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getTransaksiById(transactionId)
      .then((data) => {
        if (active) setInvoice(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Invoice tidak dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [transactionId]);

  const downloadPng = async () => {
    if (!invoice) return;
    try {
      setExporting("png");
      const canvas = createInvoiceCanvas(invoice);
      const link = document.createElement("a");
      link.download = `Invoice-${invoice.idTransaksi}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setError("Gagal membuat gambar invoice. Coba muat ulang halaman.");
    } finally {
      setExporting("");
    }
  };

  const savePdf = () => {
    // Browser akan membuka dialog cetak. Pilih "Save as PDF" untuk menyimpan invoice.
    window.print();
  };

  if (loading) {
    return (
      <main className="sk-invoice-shell">
        <div className="sk-invoice-state">
          <span className="sk-invoice-spinner" />
          <h2>Menyiapkan invoice...</h2>
          <p>Data transaksi sedang diambil dari database SmartKos.</p>
        </div>
      </main>
    );
  }

  if (error || !invoice) {
    return (
      <main className="sk-invoice-shell">
        <div className="sk-invoice-state">
          <div className="sk-invoice-state-icon">!</div>
          <h2>Invoice tidak tersedia</h2>
          <p>{error || "Data transaksi tidak ditemukan."}</p>
          <button className="sk-btn" type="button" onClick={onBack}>
            Kembali ke dashboard
          </button>
        </div>
      </main>
    );
  }

  const totalBeforeDiscount = Number(invoice.nominal || 0) + Number(invoice.denda || 0);
  const totalAfterDiscount = Number(invoice.totalBayar || 0);

  return (
    <main className="sk-invoice-shell">
      <div className="sk-invoice-topbar">
        <button type="button" className="sk-btn-outline" onClick={onBack}>
          ← Kembali ke dashboard
        </button>
        <div className="sk-invoice-actions">
          <button
            type="button"
            className="sk-btn-outline"
            onClick={downloadPng}
            disabled={Boolean(exporting)}
          >
            {exporting === "png" ? "Menyiapkan PNG..." : "Unduh PNG"}
          </button>
          <button type="button" className="sk-btn" onClick={savePdf}>
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      <section className="sk-invoice-page">
        <article className="sk-invoice-paper" ref={invoiceRef}>
          <header className="sk-invoice-brand">
            <div>
              <div className="sk-invoice-logo">SK</div>
            </div>
            <div className="sk-invoice-brand-copy">
              <span className="sk-invoice-overline">BUKTI PEMBAYARAN RESMI</span>
              <h1>{invoice.namaKos || "SmartKos"}</h1>
              <p>{invoice.alamatKos || "Sistem Manajemen Kos"}</p>
            </div>
            <div className="sk-invoice-paid-stamp">
              <span>✓</span>
              LUNAS
            </div>
          </header>

          <div className="sk-invoice-title-row">
            <div>
              <span className="sk-invoice-overline">INVOICE</span>
              <h2>{invoice.idTransaksi}</h2>
              <p>Tagihan {invoice.idTagihan} · {invoice.bulanTagihan}</p>
            </div>
            <div className="sk-invoice-date">
              <span>TANGGAL PEMBAYARAN</span>
              <strong>{formatDate(invoice.tanggalBayar)}</strong>
            </div>
          </div>

          <div className="sk-invoice-divider" />

          <section className="sk-invoice-parties">
            <div>
              <span className="sk-invoice-label">DITERIMA DARI</span>
              <strong>{invoice.namaPenghuni || "-"}</strong>
              <small>NIK {invoice.nikPenghuni || "-"}</small>
            </div>
            <div>
              <span className="sk-invoice-label">DITERIMA OLEH</span>
              <strong>{invoice.namaPemilik || invoice.namaKos || "Pemilik SmartKos"}</strong>
              <small>{invoice.namaKos || "SmartKos"}</small>
            </div>
          </section>

          <section className="sk-invoice-table-wrap">
            <table className="sk-invoice-table">
              <thead>
                <tr>
                  <th>DESKRIPSI</th>
                  <th>PERIODE</th>
                  <th className="amount">JUMLAH</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Sewa kamar kos</td>
                  <td>{invoice.bulanTagihan || "-"}</td>
                  <td className="amount">{formatRupiah(invoice.nominal)}</td>
                </tr>
                {Number(invoice.denda) > 0 && (
                  <tr>
                    <td>Denda keterlambatan</td>
                    <td>{invoice.bulanTagihan || "-"}</td>
                    <td className="amount">{formatRupiah(invoice.denda)}</td>
                  </tr>
                )}
                {Number(invoice.diskonDiterapkan) > 0 && (
                  <tr>
                    <td>Diskon pembayaran</td>
                    <td>-</td>
                    <td className="amount discount">− {formatRupiah(invoice.diskonDiterapkan)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <section className="sk-invoice-summary">
            <div className="sk-invoice-payment-meta">
              <span>METODE PEMBAYARAN</span>
              <strong>{invoice.metodeBayar || "-"}</strong>
              <small>Transaksi tersimpan pada sistem SmartKos.</small>
            </div>
            <div className="sk-invoice-totals">
              <div>
                <span>Subtotal + denda</span>
                <strong>{formatRupiah(totalBeforeDiscount)}</strong>
              </div>
              {Number(invoice.diskonDiterapkan) > 0 && (
                <div>
                  <span>Diskon</span>
                  <strong className="discount">− {formatRupiah(invoice.diskonDiterapkan)}</strong>
                </div>
              )}
              <div className="sk-invoice-grand-total">
                <span>Total tagihan</span>
                <strong>{formatRupiah(totalAfterDiscount)}</strong>
              </div>
              <div className="sk-invoice-paid-total">
                <span>Dibayarkan</span>
                <strong>{formatRupiah(invoice.jumlahDibayar)}</strong>
              </div>
            </div>
          </section>

          <footer className="sk-invoice-footer">
            <div>
              <strong>Terima kasih atas pembayaran Anda.</strong>
              <p>Invoice ini diterbitkan secara elektronik oleh SmartKos.</p>
            </div>
            <div className="sk-invoice-footer-id">
              <span>INVOICE ID</span>
              <strong>{invoice.idTransaksi}</strong>
            </div>
          </footer>
        </article>
        <p className="sk-invoice-secure-note">
          Dokumen ini merupakan bukti transaksi yang tersimpan pada database SmartKos.
          Diakses sebagai {user?.role === "PEMILIK" ? "pemilik kos" : "penghuni kos"}.
        </p>
      </section>
    </main>
  );
}
