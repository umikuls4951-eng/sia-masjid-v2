import React from 'react'
import { Mail, MessageCircle, Printer, X, CheckCircle2, Building2 } from 'lucide-react'
import {
  ACCOUNT_NAMES,
  CATEGORY_INFO,
  MOSQUE_ACCOUNTS,
  TRANSACTION_STATUSES,
} from '../constants/accountingConfig'
import { money } from '../utils/formatters'

export default function ReceiptModal({ transaction, mosqueName, parties, onClose }) {
  if (!transaction) return null

  const partyObj = parties.find((p) => p.name === transaction.party)
  const contact = transaction.partyContact || partyObj?.contact || '-'
  const partyId = partyObj?.id?.toUpperCase() || 'MJD-001'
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
    const extraInfo =
      transaction.category === 'Wakaf Temporer' && transaction.dueDate
        ? `\n• Tenor Wakaf: ${transaction.wakafDuration || 1} Tahun (Jatuh Tempo: ${transaction.dueDate})`
        : transaction.qurbanGroup
        ? `\n• Kelompok Kurban: ${transaction.qurbanGroup}${
            transaction.qurbanMembers?.length
              ? ` (${transaction.qurbanMembers.join(', ')})`
              : ''
          }`
        : ''

    const text =
      `Assalamu'alaikum Wr. Wb.\n` +
      `Yth. *${transaction.party}*,\n\n` +
      `Berikut tanda bukti transaksi / invoice resmi dari *${mosqueName}*:\n\n` +
      `*INVOICE / BUKTI TRANSAKSI*\n` +
      `• No. Bukti: ${transaction.receiptNo || transaction.id}\n` +
      `• Tanggal: ${transaction.date}\n` +
      `• Kategori: ${transaction.category}\n` +
      `• Total Nominal: *${money(transaction.amount)}*\n` +
      `• Status: ${statusObj.label}${extraInfo}\n` +
      `• Keterangan: ${transaction.note || '-'}\n\n` +
      `Jazakumullahu Khairan Katsiran.\n` +
      `_Dokumen sah diterbitkan secara elektronik oleh SIA ${mosqueName}._`

    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  const handleSendEmail = () => {
    const recipient = contact.includes('@') ? contact : ''
    const subject = `Invoice / Bukti Transaksi [${transaction.receiptNo || transaction.id}] - ${mosqueName}`
    const body =
      `Assalamu'alaikum Wr. Wb. Yth. ${transaction.party},\n\n` +
      `Berikut rincian bukti transaksi resmi Anda di ${mosqueName}:\n\n` +
      `No. Tagihan / Bukti : ${transaction.receiptNo || transaction.id}\n` +
      `Tanggal Transaksi   : ${transaction.date}\n` +
      `Kategori            : ${transaction.category}\n` +
      `Total Nominal       : ${money(transaction.amount)}\n` +
      `Status              : ${statusObj.label}\n` +
      `Uraian              : ${transaction.note || '-'}\n\n` +
      `Dokumen ini sah diterbitkan secara otomatis oleh Sistem Informasi Akuntansi Masjid tanpa memerlukan tanda tangan basah.`

    window.open(
      `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      '_blank'
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white shadow-2xl my-6">
        <div className="no-print flex items-center justify-between bg-[#122238] px-6 py-3.5 text-white">
          <span className="text-xs font-bold tracking-wide uppercase text-[#EAE0D2]">
            Pratinjau Invoice / Bukti Transaksi Digital
          </span>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#EAE0D2] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="printable-area" className="p-6 sm:p-8 space-y-6 bg-white text-[#122238]">
          <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[#122238] text-[#B68F4C] flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-[#122238]">{mosqueName}</h2>
                  <p className="text-[11px] font-semibold text-[#375273]">
                    ■ Sistem Informasi Akuntansi Syariah &nbsp; ■ ISAK 35 • PSAK 109 • PSAK 112
                  </p>
                </div>
              </div>

              <div className="pt-2 space-y-0.5 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B93B2]">
                  Kepada / Diterima Dari:
                </p>
                <p className="text-sm font-extrabold text-[#122238] uppercase">{transaction.party}</p>
                <p className="text-[#375273]">Kategori: {partyObj?.type || 'Jamaah / Pihak Ketiga'}</p>
                <p className="text-[#375273]">Kontak: {contact}</p>
                <p className="font-mono text-[11px] text-[#375273]">ID Pihak Ketiga: {partyId}</p>
              </div>
            </div>

            <div className="w-full md:w-72 rounded-xl overflow-hidden border border-[#122238] shadow-xs">
              <div className="bg-[#122238] text-white px-4 py-2 text-center font-extrabold tracking-widest text-sm">
                INVOICE / BUKTI
              </div>
              <div className="p-3.5 bg-[#F8F5F0] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#375273]">No. Bukti:</span>
                  <span className="font-mono font-bold text-[#122238]">
                    {transaction.receiptNo || transaction.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#375273]">Tanggal Transaksi:</span>
                  <span className="font-bold">{transaction.date}</span>
                </div>
                {transaction.dueDate && (
                  <div className="flex justify-between text-[#B68F4C]">
                    <span className="font-semibold">Jatuh Tempo:</span>
                    <span className="font-bold">{transaction.dueDate}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 border-t border-[#EAE0D2]">
                  <span className="text-[#375273]">Status:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#2A9D8F]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {statusObj.label}
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-[#122238] flex justify-between items-center">
                  <span className="font-bold text-[#122238]">Total Nominal:</span>
                  <span className="font-serif text-base font-extrabold text-[#122238]">
                    {money(transaction.amount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#375273]">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#375273] text-white">
                  <th className="px-4 py-2.5 text-left font-bold">Ringkasan & Uraian Transaksi</th>
                  <th className="px-4 py-2.5 text-center font-bold">Kode Akun</th>
                  <th className="px-4 py-2.5 text-right font-bold">Jumlah / Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#EAE0D2]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-sm text-[#122238]">{transaction.category}</p>
                    <p className="text-[#375273] mt-0.5">{transaction.note || 'Transaksi tercatat dalam sistem'}</p>

                    {transaction.qurbanGroup && (
                      <div className="mt-2 rounded-lg bg-[#EAE0D2]/60 px-3 py-2 text-[11px] text-[#122238] border border-[#B68F4C]/40">
                        <p className="font-bold">Kelompok Kurban: {transaction.qurbanGroup}</p>
                        {transaction.qurbanMembers && transaction.qurbanMembers.length > 0 && (
                          <p className="mt-0.5 text-[#375273]">
                            Daftar Nama Mudhahi / Peserta: <strong>{transaction.qurbanMembers.join(', ')}</strong>
                          </p>
                        )}
                      </div>
                    )}

                    {transaction.category === 'Wakaf Temporer' && transaction.dueDate && (
                      <div className="mt-2 rounded-lg bg-[#EAE0D2]/60 px-3 py-1.5 text-[11px] text-[#122238]">
                        Akad Wakaf Temporer Tenor <strong>{transaction.wakafDuration || 1} Tahun</strong> • Jatuh Tempo:{' '}
                        <strong>{transaction.dueDate}</strong>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-[11px] text-[#375273]">
                    <div>D: {debitAcc} ({ACCOUNT_NAMES[debitAcc] || ''})</div>
                    <div>K: {creditAcc} ({ACCOUNT_NAMES[creditAcc] || ''})</div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-serif text-sm font-bold text-[#122238]">
                    {money(transaction.amount)}
                  </td>
                </tr>

                <tr className="bg-[#F8F5F0] border-b border-[#EAE0D2] text-[#375273]">
                  <td colSpan={2} className="px-4 py-2 text-right font-semibold">
                    Sub Total
                  </td>
                  <td className="px-4 py-2 text-right font-serif font-semibold">
                    {money(transaction.amount)}
                  </td>
                </tr>

                <tr className="bg-[#EAE0D2] text-[#122238]">
                  <td colSpan={2} className="px-4 py-2.5 text-right font-extrabold uppercase tracking-wide">
                    Total Transaksi Sah
                  </td>
                  <td className="px-4 py-2.5 text-right font-serif text-base font-extrabold">
                    {money(transaction.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#122238]">
              Saluran & Rekening Resmi Amanah {mosqueName}:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {MOSQUE_ACCOUNTS.map((acc, i) => (
                <div key={i} className="rounded-lg bg-white p-2.5 border border-[#EAE0D2]">
                  <p className="font-bold text-[#122238]">{acc.bank}</p>
                  <p className="font-mono text-xs font-extrabold text-[#B68F4C] mt-0.5">{acc.number}</p>
                  <p className="text-[10px] text-[#375273]">{acc.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center space-y-1 pt-2 border-t border-dashed border-[#7B93B2] text-[11px] text-[#375273]">
            <p className="font-semibold text-[#122238]">
              Terima kasih telah mempercayakan amanah ZIS, Wakaf, dan Kurban Anda kepada {mosqueName}.
            </p>
            <p className="italic">
              This is computer generated receipt and does not require any stamp or signature.
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE0D2] bg-[#EAE0D2] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-xs font-bold text-[#122238] hover:bg-black/5"
          >
            Tutup
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#122238] px-4 py-2 text-xs font-bold text-white hover:bg-[#375273]"
            >
              <Printer className="h-4 w-4" />
              Cetak / Simpan PDF
            </button>
            <button
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A9D8F] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim via WhatsApp
            </button>
            <button
              onClick={handleSendEmail}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#375273] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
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
