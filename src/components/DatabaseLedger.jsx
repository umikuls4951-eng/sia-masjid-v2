import React, { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Lock,
  Search,
} from 'lucide-react'
import { ACCOUNT_NAMES, CATEGORY_INFO, TRANSACTION_STATUSES } from '../constants/accountingConfig'
import { getWakafReminderStatus, money } from '../utils/formatters'

export default function DatabaseLedger({
  transactions,
  isTreasurer,
  maskDonors,
  onToggleMaskDonors,
  onSelectReceipt,
  onOpenCorrection,
  onUpdateStatus,
  onResolveWakaf,
  onExportExcel,
}) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const displayParty = (trx) => {
    if (!maskDonors) return trx.party
    const isDonor = trx.type === 'income'
    return isDonor ? 'Hamba Allah' : trx.party
  }

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchSearch =
        (t.receiptNo || t.id).toLowerCase().includes(search.toLowerCase()) ||
        t.party.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase()) ||
        (t.note || '').toLowerCase().includes(search.toLowerCase())

      const matchCat = filterCategory === 'ALL' || t.category === filterCategory
      const matchStatus = filterStatus === 'ALL' || (t.status || 'SELESAI') === filterStatus
      return matchSearch && matchCat && matchStatus
    })
  }, [transactions, search, filterCategory, filterStatus])

  const totalNominal = useMemo(
    () => filteredTransactions.reduce((acc, item) => acc + Number(item.amount || 0), 0),
    [filteredTransactions]
  )

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white shadow-xs">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#122238] px-5 py-3.5 text-white">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold">Database Transaksi & Buku Besar</h2>
            {!isTreasurer && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#B68F4C]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#EAE0D2]">
                <Lock className="h-3 w-3" /> Mode Lihat (Takmir)
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#EAE0D2]">
            Klik baris untuk mencetak Nota/Invoice atau mengirim bukti transaksi via WhatsApp & Email.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleMaskDonors && (
            <button
              type="button"
              onClick={onToggleMaskDonors}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              {maskDonors ? <Eye className="h-3.5 w-3.5 text-[#B68F4C]" /> : <EyeOff className="h-3.5 w-3.5 text-[#B68F4C]" />}
              {maskDonors ? 'Tampilkan Nama Asli' : 'Sensor "Hamba Allah"'}
            </button>
          )}
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B68F4C] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Unduh Excel (.XLS)
          </button>
        </div>
      </div>

      {/* Baris Filter */}
      <div className="grid grid-cols-1 gap-3 border-b border-[#EAE0D2] bg-[#F8F5F0] p-3.5 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#375273]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari No. Bukti, Pihak Ketiga, Uraian..."
            className="w-full rounded-xl border border-[#EAE0D2] bg-white py-2 pr-3 pl-9 text-xs text-[#122238] focus:border-[#375273] focus:outline-none"
          />
        </div>

        <div className="relative">
          <Filter className="absolute top-2.5 left-3 h-4 w-4 text-[#375273]" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full rounded-xl border border-[#EAE0D2] bg-white py-2 pr-3 pl-9 text-xs text-[#122238] focus:border-[#375273] focus:outline-none"
          >
            <option value="ALL">Semua Jenis Akun / Kategori</option>
            {Object.keys(CATEGORY_INFO).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 text-xs text-[#122238] focus:border-[#375273] focus:outline-none"
          >
            <option value="ALL">Semua Tahapan / Status Transaksi</option>
            {TRANSACTION_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabel Buku Besar Standar: Kolom No. Akun Terpisah & Kredit Menjorok */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[#375273] text-white">
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">Tanggal</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">No. Bukti</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">Pihak Ketiga</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">Uraian & Keterangan</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 text-center font-semibold">No. Akun</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">Nama Akun</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 text-right font-semibold">Debit (Rp)</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 text-right font-semibold">Kredit (Rp)</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 font-semibold">Tahapan</th>
              <th className="border border-[#7B93B2]/30 px-3 py-2.5 text-center font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="font-serif text-[13px]">
            {filteredTransactions.map((trx, idx) => {
              const catInfo = CATEGORY_INFO[trx.category] || {}
              const debitAcc = trx.debitAccount || catInfo.debitAccount || '1110'
              const creditAcc = trx.creditAccount || catInfo.creditAccount || '4210'
              const currentStatus = trx.status || 'SELESAI'
              const statusMeta =
                TRANSACTION_STATUSES.find((s) => s.value === currentStatus) || TRANSACTION_STATUSES[5]

              const wakafReminder =
                trx.category === 'Wakaf Temporer' && trx.dueDate
                  ? getWakafReminderStatus(trx.dueDate)
                  : null

              const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F5F0]'

              return (
                <React.Fragment key={trx.id}>
                  {/* Baris 1: Akun DEBIT (Rata Kiri) */}
                  <tr
                    onClick={() => onSelectReceipt(trx)}
                    className={`cursor-pointer transition-colors hover:bg-[#EAE0D2]/60 ${rowBg}`}
                  >
                    <td rowSpan={2} className="border border-[#EAE0D2] px-3 py-2 align-middle whitespace-nowrap font-sans text-xs">
                      {trx.date}
                    </td>
                    <td rowSpan={2} className="border border-[#EAE0D2] px-3 py-2 align-middle whitespace-nowrap font-sans text-xs font-bold text-[#375273]">
                      {trx.receiptNo || trx.id}
                    </td>
                    <td rowSpan={2} className="border border-[#EAE0D2] px-3 py-2 align-middle font-sans text-xs font-semibold text-[#122238]">
                      {displayParty(trx)}
                    </td>
                    <td rowSpan={2} className="border border-[#EAE0D2] px-3 py-2 align-middle font-sans text-xs">
                      <div className="font-bold text-[#122238]">{trx.category}</div>
                      <div className="text-[11px] text-[#375273]">{trx.note || '-'}</div>

                      {trx.isCorrection && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#DFC7C1] px-1.5 py-0.5 text-[10px] font-bold text-[#122238]">
                          <Edit3 className="h-2.5 w-2.5" /> Koreksi: {trx.correctedFromId}
                        </span>
                      )}

                      {trx.category === 'Wakaf Temporer' && trx.dueDate && (
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <span className="inline-flex items-center gap-1 rounded bg-[#B68F4C]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#122238]">
                            <Clock className="h-2.5 w-2.5 text-[#B68F4C]" />
                            {trx.wakafDuration || 1} Thn (s/d {trx.dueDate})
                          </span>
                          {wakafReminder?.isAlert && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#DFC7C1] px-1.5 py-0.5 text-[10px] font-bold text-[#122238]">
                              <AlertCircle className="h-2.5 w-2.5 text-red-700" />
                              {wakafReminder.badge}
                            </span>
                          )}
                          {isTreasurer && trx.wakafResolution !== 'RESOLVED' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onResolveWakaf(trx)
                              }}
                              className="rounded bg-[#122238] px-1.5 py-0.5 text-[10px] font-semibold text-white"
                            >
                              Konfirmasi
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Kolom No. Akun Debit */}
                    <td className="border border-[#EAE0D2] px-3 py-2 text-center font-bold text-[#122238]">
                      {debitAcc}
                    </td>
                    {/* Kolom Nama Akun Debit (Rata Kiri) */}
                    <td className="border border-[#EAE0D2] px-3 py-2 text-left font-semibold text-[#122238]">
                      {ACCOUNT_NAMES[debitAcc] || trx.category}
                    </td>
                    {/* Nominal Debit */}
                    <td className="border border-[#EAE0D2] px-3 py-2 text-right whitespace-nowrap font-bold text-[#122238]">
                      {money(trx.amount)}
                    </td>
                    {/* Nominal Kredit Kosong */}
                    <td className="border border-[#EAE0D2] px-3 py-2 text-right text-[#7B93B2]">-</td>

                    {/* Status Tahapan */}
                    <td
                      rowSpan={2}
                      className="border border-[#EAE0D2] px-3 py-2 align-middle whitespace-nowrap font-sans"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isTreasurer ? (
                        <select
                          value={currentStatus}
                          onChange={(e) => onUpdateStatus(trx.id, e.target.value)}
                          className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold focus:outline-none ${statusMeta.color}`}
                        >
                          {TRANSACTION_STATUSES.map((st) => (
                            <option key={st.value} value={st.value} className="bg-white text-[#122238]">
                              {st.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${statusMeta.color}`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {statusMeta.label}
                        </span>
                      )}
                    </td>

                    {/* Tombol Aksi */}
                    <td
                      rowSpan={2}
                      className="border border-[#EAE0D2] px-3 py-2 align-middle text-center whitespace-nowrap font-sans"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectReceipt(trx)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#122238] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#375273]"
                        >
                          <FileText className="h-3 w-3" />
                          Nota
                        </button>
                        {isTreasurer && !trx.isCorrection && (
                          <button
                            type="button"
                            onClick={() => onOpenCorrection(trx)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#B68F4C] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                          >
                            <Edit3 className="h-3 w-3" />
                            Koreksi
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Baris 2: Akun KREDIT (Condong / Menjorok ke Kanan pl-9) */}
                  <tr
                    onClick={() => onSelectReceipt(trx)}
                    className={`cursor-pointer transition-colors hover:bg-[#EAE0D2]/60 ${rowBg}`}
                  >
                    <td className="border border-[#EAE0D2] px-3 py-2 text-center font-bold text-[#375273]">
                      {creditAcc}
                    </td>
                    <td className="border border-[#EAE0D2] py-2 pr-3 pl-9 text-left text-[#375273]">
                      {ACCOUNT_NAMES[creditAcc] || trx.category}
                    </td>
                    <td className="border border-[#EAE0D2] px-3 py-2 text-right text-[#7B93B2]">-</td>
                    <td className="border border-[#EAE0D2] px-3 py-2 text-right whitespace-nowrap font-bold text-[#122238]">
                      {money(trx.amount)}
                    </td>
                  </tr>
                </React.Fragment>
              )
            })}

            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center font-sans text-xs text-[#375273]">
                  Tidak ada data transaksi pada periode/filter yang dipilih.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[#EAE0D2] font-serif text-sm font-bold text-[#122238]">
              <td colSpan={6} className="border border-[#EAE0D2] px-3 py-3 text-right uppercase">
                Total Mutasi Debit & Kredit ({filteredTransactions.length} Transaksi)
              </td>
              <td className="border border-[#EAE0D2] px-3 py-3 text-right whitespace-nowrap">
                {money(totalNominal)}
              </td>
              <td className="border border-[#EAE0D2] px-3 py-3 text-right whitespace-nowrap">
                {money(totalNominal)}
              </td>
              <td colSpan={2} className="border border-[#EAE0D2] px-3 py-3 text-center font-sans text-xs text-[#2A9D8F]">
                SEIMBANG
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
