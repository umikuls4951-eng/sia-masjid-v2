import React, { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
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
  onSelectReceipt,
  onOpenCorrection,
  onUpdateStatus,
  onResolveWakaf,
  onExportCSV,
}) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const displayParty = (trx) => {
    if (!maskDonors) return trx.party
    const isDonor = trx.type === 'income'
    return isDonor ? 'Hamba Allah (Disensor)' : trx.party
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
    <div className="space-y-4">
      {/* Header Toolbar Ala Excel */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#122238] px-6 py-4 text-white">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">Database Transaksi & Buku Besar Interaktif</h2>
              {!isTreasurer && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#B68F4C]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#EAE0D2]">
                  <Lock className="h-3 w-3" /> Mode Lihat (Takmir)
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#EAE0D2]">
              Klik baris transaksi untuk mencetak Nota/Invoice atau mengirim tanda bukti ke WhatsApp & Email.
            </p>
          </div>

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B68F4C] px-4 py-2 text-xs font-bold text-white shadow transition hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Unduh Database Excel (.CSV)
          </button>
        </div>

        {/* Baris Filter & Pencarian */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#EAE0D2] bg-[#F8F5F0] p-4 md:grid-cols-3">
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

        {/* Tabel Spreadsheet Interaktif */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#375273] text-white">
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">Tanggal</th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">No. Bukti</th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">Pihak Ketiga</th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">
                  Kategori, Uraian & Tenor Wakaf
                </th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">
                  Jurnal Akun (D / K)
                </th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 text-right font-semibold">
                  Nominal (Rp)
                </th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 font-semibold">
                  Tahapan Transaksi
                </th>
                <th className="border border-[#7B93B2]/30 px-3 py-3 text-center font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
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

                return (
                  <tr
                    key={trx.id}
                    onClick={() => onSelectReceipt(trx)}
                    className={`cursor-pointer transition-colors hover:bg-[#EAE0D2]/70 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F5F0]'
                    } ${trx.isCorrection ? 'border-l-4 border-l-[#B68F4C]' : ''}`}
                  >
                    <td className="border border-[#EAE0D2] px-3 py-2.5 whitespace-nowrap font-medium text-[#122238]">
                      {trx.date}
                    </td>
                    <td className="border border-[#EAE0D2] px-3 py-2.5 whitespace-nowrap font-mono font-bold text-[#375273]">
                      {trx.receiptNo || trx.id}
                    </td>
                    <td className="border border-[#EAE0D2] px-3 py-2.5 font-semibold text-[#122238]">
                      {displayParty(trx)}
                    </td>
                    <td className="border border-[#EAE0D2] px-3 py-2.5">
                      <div className="font-bold text-[#122238]">{trx.category}</div>
                      <div className="text-[11px] text-[#375273]">{trx.note || '-'}</div>

                      {/* Badge Keterhubungan Jurnal Koreksi (Poin 8) */}
                      {trx.isCorrection && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#DFC7C1] px-2 py-0.5 text-[10px] font-bold text-[#122238]">
                          <Edit3 className="h-3 w-3" />
                          Koreksi atas ID: {trx.correctedFromId}
                        </span>
                      )}

                      {/* Info Tenor & Pengingat Wakaf Temporer (Poin 2 & Poin 7) */}
                      {trx.category === 'Wakaf Temporer' && trx.dueDate && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded bg-[#B68F4C]/15 px-2 py-0.5 text-[10px] font-bold text-[#122238]">
                            <Clock className="h-3 w-3 text-[#B68F4C]" />
                            Tenor {trx.wakafDuration || 1} Thn • Berakhir: {trx.dueDate}
                          </span>
                          {wakafReminder?.isAlert && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#DFC7C1] px-2 py-0.5 text-[10px] font-bold text-[#122238]">
                              <AlertCircle className="h-3 w-3 text-red-700" />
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
                              className="rounded bg-[#122238] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#375273]"
                            >
                              Konfirmasi Wakif
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="border border-[#EAE0D2] px-3 py-2.5 font-mono text-[11px] text-[#375273]">
                      <div>
                        <span className="font-bold text-[#122238]">D:</span> {debitAcc}{' '}
                        {ACCOUNT_NAMES[debitAcc] || ''}
                      </div>
                      <div>
                        <span className="font-bold text-[#122238]">K:</span> {creditAcc}{' '}
                        {ACCOUNT_NAMES[creditAcc] || ''}
                      </div>
                    </td>

                    <td className="border border-[#EAE0D2] px-3 py-2.5 text-right whitespace-nowrap font-bold text-[#122238]">
                      {money(trx.amount)}
                    </td>

                    {/* Tahapan / Status Transaksi (Poin 10) */}
                    <td
                      className="border border-[#EAE0D2] px-3 py-2.5 whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isTreasurer ? (
                        <select
                          value={currentStatus}
                          onChange={(e) => onUpdateStatus(trx.id, e.target.value)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold focus:outline-none ${statusMeta.color}`}
                        >
                          {TRANSACTION_STATUSES.map((st) => (
                            <option key={st.value} value={st.value} className="bg-white text-[#122238]">
                              {st.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${statusMeta.color}`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {statusMeta.label}
                        </span>
                      )}
                    </td>

                    {/* Aksi Nota & Koreksi */}
                    <td
                      className="border border-[#EAE0D2] px-3 py-2.5 text-center whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectReceipt(trx)}
                          title="Lihat & Kirim Nota"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#122238] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#375273]"
                        >
                          <FileText className="h-3 w-3" />
                          Nota
                        </button>
                        {isTreasurer && !trx.isCorrection && (
                          <button
                            type="button"
                            onClick={() => onOpenCorrection(trx)}
                            title="Buat Jurnal Koreksi Terhubung"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#B68F4C] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:opacity-90"
                          >
                            <Edit3 className="h-3 w-3" />
                            Koreksi
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#375273]">
                    Tidak ada data transaksi yang cocok dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-[#EAE0D2] font-extrabold text-[#122238]">
                <td colSpan={5} className="border border-[#EAE0D2] px-3 py-3 text-right uppercase">
                  Total Akumulasi ({filteredTransactions.length} Transaksi)
                </td>
                <td className="border border-[#EAE0D2] px-3 py-3 text-right text-sm">
                  {money(totalNominal)}
                </td>
                <td colSpan={2} className="border border-[#EAE0D2] px-3 py-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
