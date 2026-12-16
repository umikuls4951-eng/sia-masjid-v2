import { ACCOUNT_NAMES, CATEGORY_INFO, TRANSACTION_STATUSES } from '../constants/accountingConfig'

export function money(value) {
  const num = Number(value) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function calculateDueDate(startDateStr, durationYears) {
  if (!startDateStr || !durationYears) return ''
  const date = new Date(startDateStr)
  if (Number.isNaN(date.getTime())) return ''
  date.setFullYear(date.getFullYear() + Number(durationYears))
  return date.toISOString().slice(0, 10)
}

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

export function generateReceiptNumber(dateStr, index) {
  const cleanDate = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, '')
  const seq = String(index).padStart(4, '0')
  return `INV/MSJ/${cleanDate}/${seq}`
}

export function exportFormattedExcel(transactions, mosqueName, maskDonors = false) {
  const safeList = Array.isArray(transactions) ? transactions : []
  const todayStr = new Date().toISOString().slice(0, 10)
  const fileName = `Buku_Besar_SIA_${(mosqueName || 'Masjid').replace(/\s+/g, '_')}_${todayStr}.xlsx`

  const rows = [
    [`${(mosqueName || 'MASJID').toUpperCase()} — JURNAL UMUM & BUKU BESAR SYARIAH`],
    [`Standar Pelaporan: ISAK 35 • PSAK 109 (ZIS) • PSAK 112 (Wakaf) • Amanah Kurban | Dicetak: ${todayStr}`],
    [],
    [
      'Tanggal',
      'No. Bukti',
      'Pihak Ketiga',
      'Keterangan Transaksi',
      'No. Akun',
      'Nama Akun (Kredit Menjorok)',
      'Debit (Rp)',
      'Kredit (Rp)',
      'Status Tahapan',
    ],
  ]

  let totalDebit = 0
  let totalKredit = 0

  safeList.forEach((t) => {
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

    const qurbanDetail = t.qurbanGroup
      ? ` [Kelompok Kurban: ${t.qurbanGroup}${t.qurbanMembers?.length ? ' - Peserta: ' + t.qurbanMembers.join(', ') : ''}]`
      : ''
    const wakafDetail = t.dueDate
      ? ` (Tenor ${t.wakafDuration || 1} Thn, Jatuh Tempo: ${t.dueDate})`
      : ''

    // Baris 1: Akun Debit (rata kiri)
    rows.push([
      t.date,
      t.receiptNo || t.id,
      partyName,
      `${t.category}${t.note ? ' - ' + t.note : ''}${qurbanDetail}${wakafDetail}`,
      dAcc,
      dName,
      amt,
      '',
      statusLabel,
    ])

    // Baris 2: Akun Kredit (menjorok ke kanan)
    rows.push([
      '',
      '',
      '',
      '',
      cAcc,
      `      ${cName}`,
      '',
      amt,
      '',
    ])
  })

  rows.push([
    '',
    '',
    '',
    '',
    '',
    'TOTAL MUTASI DEBIT & KREDIT',
    totalDebit,
    totalKredit,
    'SEIMBANG',
  ])

  if (window.XLSX) {
    const wb = window.XLSX.utils.book_new()
    const ws = window.XLSX.utils.aoa_to_sheet(rows)
    ws['!cols'] = [
      { wch: 13 },
      { wch: 22 },
      { wch: 22 },
      { wch: 42 },
      { wch: 10 },
      { wch: 42 },
      { wch: 16 },
      { wch: 16 },
      { wch: 20 },
    ]
    window.XLSX.utils.book_append_sheet(wb, ws, 'Buku Besar Masjid')
    window.XLSX.writeFile(wb, fileName)
    return
  }

  const csv = rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName.replace('.xlsx', '.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
