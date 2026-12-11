import { ACCOUNT_NAMES, CATEGORY_INFO, TRANSACTION_STATUSES } from '../constants/accountingConfig'

// Format mata uang Rupiah
export function money(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

// Menghitung tanggal berakhirnya Wakaf Temporer berdasarkan tanggal mulai + durasi tahun
export function calculateDueDate(startDateStr, durationYears) {
  if (!startDateStr || !durationYears) return ''
  const date = new Date(startDateStr)
  if (Number.isNaN(date.getTime())) return ''
  date.setFullYear(date.getFullYear() + Number(durationYears))
  return date.toISOString().slice(0, 10)
}

// Menghitung sisa hari menuju jatuh tempo & status pengingat 3 bulan (90 hari) s/d 1 minggu (7 hari)
export function getWakafReminderStatus(dueDateStr) {
  if (!dueDateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDateStr)
  due.setHours(0, 0, 0, 0)

  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return {
      isAlert: true,
      level: 'OVERDUE',
      daysLeft: diffDays,
      badge: `Lewat ${Math.abs(diffDays)} Hari`,
      message: `Melewati jatuh tempo (${dueDateStr}). Segera konfirmasi dengan Wakif.`,
    }
  }

  if (diffDays <= 90 && diffDays >= 7) {
    return {
      isAlert: true,
      level: diffDays <= 14 ? 'URGENT' : 'WARNING',
      daysLeft: diffDays,
      badge: `Jatuh Tempo ${diffDays} Hari Lagi`,
      message: `Konfirmasi Wakif sebelum ${dueDateStr} (lanjut temporer / ubah permanen / kembalikan).`,
    }
  }

  if (diffDays < 7 && diffDays >= 0) {
    return {
      isAlert: true,
      level: 'CRITICAL',
      daysLeft: diffDays,
      badge: `H-${diffDays} Jatuh Tempo`,
      message: `Batas akhir konfirmasi (${dueDateStr}). Segera eksekusi keputusan Wakif.`,
    }
  }

  return {
    isAlert: false,
    level: 'SAFE',
    daysLeft: diffDays,
    badge: `Sisa ${diffDays} Hari`,
    message: '',
  }
}

// Membuat nomor bukti transaksi otomatis
export function generateReceiptNumber(dateStr, index) {
  const cleanDate = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, '')
  const seq = String(index).padStart(4, '0')
  return `INV/MSJ/${cleanDate}/${seq}`
}

// Ekspor Database ke File Excel (.xls) Terformat Rapi Berwarna sesuai Buku Besar Akuntansi
export function exportFormattedExcel(transactions, mosqueName, maskDonors = false) {
  const todayStr = new Date().toISOString().slice(0, 10)
  let totalDebit = 0
  let totalKredit = 0

  const rowsHtml = transactions
    .map((t, idx) => {
      const catInfo = CATEGORY_INFO[t.category] || {}
      const dAcc = t.debitAccount || catInfo.debitAccount || '1110'
      const cAcc = t.creditAccount || catInfo.creditAccount || '4210'
      const dName = ACCOUNT_NAMES[dAcc] || t.category
      const cName = ACCOUNT_NAMES[cAcc] || t.category
      const amt = Number(t.amount) || 0
      totalDebit += amt
      totalKredit += amt

      const partyName = maskDonors && t.type === 'income' ? 'Hamba Allah' : t.party
      const statusLabel =
        TRANSACTION_STATUSES.find((s) => s.value === (t.status || 'SELESAI'))?.label || 'Sudah Selesai'
      const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8F5F0'

      return `
        <tr style="background-color:${bg};">
          <td rowspan="2" style="border:1px solid #94A3B8; padding:6px; text-align:center; vertical-align:middle;">${t.date}</td>
          <td rowspan="2" style="border:1px solid #94A3B8; padding:6px; text-align:center; vertical-align:middle; font-weight:bold; color:#122238;">${t.receiptNo || t.id}</td>
          <td rowspan="2" style="border:1px solid #94A3B8; padding:6px; text-align:left; vertical-align:middle;">${partyName}</td>
          <td rowspan="2" style="border:1px solid #94A3B8; padding:6px; text-align:left; vertical-align:middle;">${t.category}${t.note ? ' - ' + t.note : ''}${t.dueDate ? ' (Tenor ' + (t.wakafDuration || 1) + ' Thn, Jatuh Tempo: ' + t.dueDate + ')' : ''}</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:center; font-weight:bold; color:#122238;">${dAcc}</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:left; color:#122238;">${dName}</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:right; font-weight:bold; color:#122238;">${amt.toLocaleString('id-ID')}</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:right; color:#7B93B2;">-</td>
          <td rowspan="2" style="border:1px solid #94A3B8; padding:6px; text-align:center; vertical-align:middle;">${statusLabel}</td>
        </tr>
        <tr style="background-color:${bg};">
          <td style="border:1px solid #94A3B8; padding:6px; text-align:center; font-weight:bold; color:#375273;">${cAcc}</td>
          <td style="border:1px solid #94A3B8; padding:6px 6px 6px 28px; text-align:left; color:#375273;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${cName}</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:right; color:#7B93B2;">-</td>
          <td style="border:1px solid #94A3B8; padding:6px; text-align:right; font-weight:bold; color:#122238;">${amt.toLocaleString('id-ID')}</td>
        </tr>
      `
    })
    .join('')

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: "Times New Roman", Calibri, serif; font-size: 11pt; }
        table { border-collapse: collapse; width: 100%; }
      </style>
    </head>
    <body>
      <table>
        <tr>
          <td colspan="9" style="background-color:#122238; color:#FFFFFF; font-size:15pt; font-weight:bold; padding:12px; text-align:center;">
            ${mosqueName.toUpperCase()} — JURNAL UMUM & DATABASE BUKU BESAR SYARIAH
          </td>
        </tr>
        <tr>
          <td colspan="9" style="background-color:#EAE0D2; color:#122238; font-size:10pt; font-weight:bold; padding:6px; text-align:center;">
            Standar Pelaporan: ISAK 35 • PSAK 109 (ZIS) • PSAK 112 (Wakaf) | Dicetak: ${todayStr}
          </td>
        </tr>
        <tr><td colspan="9" style="height:6px;"></td></tr>
        <tr style="background-color:#375273; color:#FFFFFF; font-weight:bold; text-align:center;">
          <th style="border:1px solid #122238; padding:8px;">Tanggal</th>
          <th style="border:1px solid #122238; padding:8px;">No. Bukti</th>
          <th style="border:1px solid #122238; padding:8px;">Pihak Ketiga</th>
          <th style="border:1px solid #122238; padding:8px;">Keterangan Transaksi</th>
          <th style="border:1px solid #122238; padding:8px;">No. Akun</th>
          <th style="border:1px solid #122238; padding:8px;">Nama Akun (Kredit Menjorok)</th>
          <th style="border:1px solid #122238; padding:8px;">Debit (Rp)</th>
          <th style="border:1px solid #122238; padding:8px;">Kredit (Rp)</th>
          <th style="border:1px solid #122238; padding:8px;">Status Tahapan</th>
        </tr>
        ${rowsHtml}
        <tr style="background-color:#EAE0D2; font-weight:bold; color:#122238;">
          <td colspan="6" style="border:1px solid #122238; padding:8px; text-align:right;">TOTAL MUTASI DEBIT & KREDIT</td>
          <td style="border:1px solid #122238; padding:8px; text-align:right;">${totalDebit.toLocaleString('id-ID')}</td>
          <td style="border:1px solid #122238; padding:8px; text-align:right;">${totalKredit.toLocaleString('id-ID')}</td>
          <td style="border:1px solid #122238; padding:8px; text-align:center;">SEIMBANG</td>
        </tr>
      </table>
    </body>
    </html>
  `

  const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Buku_Besar_SIA_${mosqueName.replace(/\s+/g, '_')}_${todayStr}.xls`
  link.click()
  URL.revokeObjectURL(url)
}
