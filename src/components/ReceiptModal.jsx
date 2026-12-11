import React from 'react'
import { Mail, MessageCircle, Printer, X, CheckCircle2, FileText } from 'lucide-react'
import { ACCOUNT_NAMES, CATEGORY_INFO, TRANSACTION_STATUSES } from '../constants/accountingConfig'
import { money } from '../utils/formatters'

export default function ReceiptModal({ transaction, mosqueName, parties, onClose }) {
  if (!transaction) return null

  const partyObj = parties.find((p) => p.name === transaction.party)
  const contact = transaction.partyContact || partyObj?.contact || ''
  const catInfo = CATEGORY_INFO[transaction.category] || {}
  const debitAcc = transaction.debitAccount || catInfo.debitAccount || '1110'
  const creditAcc = transaction.creditAccount || catInfo.creditAccount || '4210'
  const statusObj =
    TRANSACTION_STATUSES.find((s) => s.value === transaction.status) || TRANSACTION_STATUSES[5]

  const handlePrint = () => {
    window.print()
  }

  const handleSendWhatsApp = () => {
    const cleanPhone = contact.replace(/[^0-9]/g, '').replace(/^0/, '62')
    const wakafInfo =
      transaction.category === 'Wakaf Temporer' && transaction.dueDate
        ? `\n• Tenor Wakaf: ${transaction.wakafDuration || '-'} Tahun (Berakhir: ${transaction.dueDate})`
        : ''

    const text =
      `Assalamu'alaikum Wr. Wb.\n` +
      `Yth. *${transaction.party}*,\n\n` +
      `Berikut kami sampaikan tanda bukti transaksi resmi dari *${mosqueName}*:\n\n` +
      `*TANDA BUKTI / INVOICE TRANSAKSI*\n` +
      `• No. Bukti: ${transaction.receiptNo || transaction.id}\n` +
      `• Tanggal: ${transaction.date}\n` +
      `• Kategori: ${transaction.category}\n` +
      `• Nominal: *${money(transaction.amount)}*\n` +
      `• Status: ${statusObj.label}${wakafInfo}\n` +
      `• Keterangan: ${transaction.note || '-'}\n\n` +
      `Jazakumullahu Khairan Katsiran atas kepercayaan dan amanah Anda.\n` +
      `_Dokumen sah diterbitkan secara elektronik oleh SIA ${mosqueName}._`

    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  const handleSendEmail = () => {
    const recipient = contact.includes('@') ? contact : ''
    const subject = `Tanda Bukti Transaksi [${transaction.receiptNo || transaction.id}] - ${mosqueName}`
    const body =
      `Assalamu'alaikum Wr. Wb. Yth. ${transaction.party},\n\n` +
      `Terima kasih atas transaksi/amanah Anda bersama ${mosqueName}. Berikut rincian tanda bukti resmi:\n\n` +
      `No. Bukti   : ${transaction.receiptNo || transaction.id}\n` +
      `Tanggal     : ${transaction.date}\n` +
      `Kategori    : ${transaction.category}\n` +
      `Nominal     : ${money(transaction.amount)}\n` +
      `Status      : ${statusObj.label}\n` +
      (transaction.dueDate ? `Jatuh Tempo : ${transaction.dueDate} (${transaction.wakafDuration || '-'} Tahun)\n` : '') +
      `Uraian      : ${transaction.note || '-'}\n\n` +
      `Dokumen ini dicetak secara otomatis oleh Sistem Informasi Akuntansi Masjid dan sah tanpa memerlukan tanda tangan basah.\n\n` +
      `Wassalamu'alaikum Wr. Wb.\nBendahara ${mosqueName}`

    window.open(
      `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      '_blank'
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white shadow-2xl">
        {/* Header Modal (Tidak ikut tercetak) */}
        <div className="no-print flex items-center justify-between bg-[#122238] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#B68F4C]" />
            <span className="font-semibold">Tanda Bukti Transaksi / Invoice Resmi</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#EAE0D2] transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Area Nota yang Akan Dicetak / Disimpan PDF */}
        <div id="printable-area" className="space-y-5 p-6 sm:p-8">
          {/* Kop Nota */}
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#122238] pb-5 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#B68F4C] uppercase">
                Sistem Informasi Akuntansi Syariah
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#122238]">{mosqueName}</h2>
              <p className="mt-1 text-xs text-[#375273]">
                Laporan & Bukti Transaksi Standar ISAK 35 • PSAK 109 • PSAK 112
              </p>
            </div>
            <div className="sm:text-right">
              <span className="inline-block rounded-md bg-[#122238] px-3 py-1 text-xs font-bold tracking-wider text-white">
                BUKTI TRANSAKSI
              </span>
              <p className="mt-2 font-mono text-xs font-semibold text-[#375273]">
                {transaction.receiptNo || transaction.id}
              </p>
              <p className="text-xs text-[#375273]">Tanggal: {transaction.date}</p>
            </div>
          </div>

          {/* Info Pihak Ketiga & Status */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#375273] uppercase">
                Pihak Ketiga (Muzakki / Wakif / Vendor / Mustahik)
              </p>
              <p className="mt-1 text-base font-bold text-[#122238]">{transaction.party}</p>
              <p className="text-xs text-[#375273]">
                Kontak: {contact && contact !== '-' ? contact : 'Tidak tercantum'}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold tracking-wider text-[#375273] uppercase">
                Status Tahapan Transaksi
              </p>
              <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#2A9D8F]/15 px-3 py-1 text-xs font-bold text-[#2A9D8F]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {statusObj.label}
              </div>
              {transaction.isCorrection && (
                <p className="mt-1 text-[11px] font-semibold text-[#B68F4C]">
                  * Jurnal Koreksi atas ID: {transaction.correctedFromId}
                </p>
              )}
            </div>
          </div>

          {/* Tabel Rincian Transaksi */}
          <div className="overflow-hidden rounded-xl border border-[#EAE0D2]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#375273] text-white">
                  <th className="px-4 py-2.5">Kategori & Uraian Transaksi</th>
                  <th className="px-4 py-2.5">Kode Akun</th>
                  <th className="px-4 py-2.5 text-right">Jumlah (IDR)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#EAE0D2]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#122238]">{transaction.category}</p>
                    <p className="mt-0.5 text-[#375273]">{transaction.note || 'Transaksi tercatat'}</p>
                    {transaction.category === 'Wakaf Temporer' && transaction.dueDate && (
                      <div className="mt-2 rounded-md border border-[#B68F4C]/40 bg-[#EAE0D2]/50 px-2.5 py-1.5 text-[11px] text-[#122238]">
                        <strong>Akad Wakaf Temporer:</strong> Tenor{' '}
                        <strong>{transaction.wakafDuration || 1} Tahun</strong> • Jatuh Tempo pada{' '}
                        <strong>{transaction.dueDate}</strong>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#375273]">
                    <div>D: {debitAcc} ({ACCOUNT_NAMES[debitAcc] || 'Kas/Beban'})</div>
                    <div>K: {creditAcc} ({ACCOUNT_NAMES[creditAcc] || 'Dana/Kas'})</div>
                  </td>
                  <td className="px-4 py-3.5 text-right text-sm font-extrabold text-[#122238]">
                    {money(transaction.amount)}
                  </td>
                </tr>
                <tr className="bg-[#EAE0D2]/60 font-bold text-[#122238]">
                  <td colSpan={2} className="px-4 py-2.5 text-right uppercase">
                    Total Nominal Transaksi
                  </td>
                  <td className="px-4 py-2.5 text-right text-base text-[#122238]">
                    {money(transaction.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer Dokumen Elektronik */}
          <div className="border-t border-dashed border-[#7B93B2] pt-3 text-center text-[11px] text-[#375273]">
            <p className="italic">
              Dokumen ini diterbitkan secara otomatis oleh Sistem Informasi Akuntansi {mosqueName} dan sah tanpa memerlukan tanda tangan basah.
            </p>
          </div>
        </div>

        {/* Tombol Cetak & Kirim Softfile (Tidak ikut tercetak) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE0D2] bg-[#EAE0D2] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-xs font-semibold text-[#122238] hover:bg-black/5"
          >
            Tutup
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#122238] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#375273]"
            >
              <Printer className="h-4 w-4" />
              Cetak / Simpan PDF
            </button>
            <button
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A9D8F] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim via WhatsApp
            </button>
            <button
              onClick={handleSendEmail}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#375273] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <Mail className="h-4 w-4" />
              Kirim via Email
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
