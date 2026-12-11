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

// Menghitung tanggal berakhirnya Wakaf Temporer berdasarkan tanggal mulai + durasi tahun (Poin 7)
export function calculateDueDate(startDateStr, durationYears) {
  if (!startDateStr || !durationYears) return ''
  const date = new Date(startDateStr)
  if (Number.isNaN(date.getTime())) return ''
  date.setFullYear(date.getFullYear() + Number(durationYears))
  return date.toISOString().slice(0, 10)
}

// Menghitung sisa hari menuju jatuh tempo & status pengingat 3 bulan (90 hari) s/d 1 minggu (7 hari) (Poin 2)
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
      badge: `Lewat Jatuh Tempo (${Math.abs(diffDays)} hari)`,
      message: `Wakaf temporer telah melewati tanggal jatuh tempo (${dueDateStr}). Segera lakukan konfirmasi penyelesaian dengan Wakif.`,
    }
  }

  // Rentang pengingat wajib: minimal 3 bulan (90 hari) dan maksimal 1 minggu (7 hari) sebelum jatuh tempo
  if (diffDays <= 90 && diffDays >= 7) {
    return {
      isAlert: true,
      level: diffDays <= 14 ? 'URGENT' : 'WARNING',
      daysLeft: diffDays,
      badge: `Jatuh Tempo ${diffDays} Hari Lagi`,
      message: `Konfirmasi Wakif diperlukan: apakah wakaf temporer dilanjutkan, diubah menjadi Wakaf Permanen, atau dikembalikan (Jatuh tempo: ${dueDateStr}).`,
    }
  }

  if (diffDays < 7 && diffDays >= 0) {
    return {
      isAlert: true,
      level: 'CRITICAL',
      daysLeft: diffDays,
      badge: `Kritis: ${diffDays} Hari Lagi`,
      message: `Batas akhir konfirmasi H-${diffDays} (${dueDateStr}). Segera eksekusi keputusan Wakif.`,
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

// Membuat nomor bukti transaksi otomatis ala invoice resmi
export function generateReceiptNumber(dateStr, index) {
  const cleanDate = (dateStr || new Date().toISOString().slice(0, 10)).replace(/-/g, '')
  const seq = String(index).padStart(4, '0')
  return `INV/MSJ/${cleanDate}/${seq}`
}
