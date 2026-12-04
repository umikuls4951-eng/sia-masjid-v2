import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  PlusCircle,
  Printer,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const STORAGE_KEY = 'sia-masjid-data-v1'
const NAVY = '#1E293B'
const TEAL = '#2A9D8F'
const CORAL = '#E76F51'
const GOLD = '#E9C46A'
const CHART_COLORS = [NAVY, TEAL, CORAL, GOLD]
const CURRENT_YEAR = new Date().getFullYear()
const TODAY = new Date().toISOString().slice(0, 10)
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const CATEGORY_INFO = {
  'Zakat Fitrah': { account: '4110', fund: 'zakat', kind: 'income' },
  'Zakat Mal': { account: '4120', fund: 'zakat', kind: 'income' },
  'Infak Bebas': { account: '4210', fund: 'unrestricted', kind: 'income' },
  'Infak Terikat': { account: '4220', fund: 'restricted', kind: 'income' },
  Sedekah: { account: '4230', fund: 'unrestricted', kind: 'income' },
  Hibah: { account: '4240', fund: 'unrestricted', kind: 'income' },
  'Wakaf Permanen': { account: '3310', fund: 'waqfPermanent', kind: 'income' },
  'Wakaf Temporer': { account: '2130', fund: 'waqfTemporary', kind: 'income' },
  'Pembelian Operasional': { account: '5110', fund: 'unrestricted', kind: 'expense' },
  'Kafalah Marbot': { account: '5120', fund: 'unrestricted', kind: 'expense' },
  'Penyaluran ZIS': { account: '5130', fund: 'zakat', kind: 'expense' },
  Santunan: { account: '5140', fund: 'unrestricted', kind: 'expense' },
}
const ACCOUNT_NAMES = {
  1110: 'Kas dan Bank',
  2130: 'Utang Wakaf Temporer',
  3110: 'Dana Tanpa Pembatasan',
  3210: 'Dana Dengan Pembatasan',
  3310: 'Dana Wakaf Permanen',
  4110: 'Penerimaan Zakat Fitrah',
  4120: 'Penerimaan Zakat Mal',
  4210: 'Penerimaan Infak Bebas',
  4220: 'Penerimaan Infak Terikat',
  4230: 'Penerimaan Sedekah',
  4240: 'Penerimaan Hibah',
  5110: 'Beban Operasional',
  5120: 'Beban Kafalah Marbot',
  5130: 'Penyaluran ZIS',
  5140: 'Beban Santunan',
}
const PARTY_SEED = [
  { id: 'p1', name: 'Keluarga Hidayat', type: 'Donatur / Muzakki' },
  { id: 'p2', name: 'Hamba Allah', type: 'Donatur / Muzakki' },
  { id: 'p3', name: 'Bapak Ahmad Fauzi', type: 'Wakif' },
  { id: 'p4', name: 'Toko Berkah Jaya', type: 'Vendor / Toko' },
  { id: 'p5', name: 'Ibu Siti Aminah', type: 'Mustahik' },
  { id: 'p6', name: 'Marbot Masjid', type: 'Pengurus' },
  { id: 'p7', name: 'CV Sinar Bersih', type: 'Vendor / Toko' },
  { id: 'p8', name: 'Jamaah Jumat', type: 'Donatur / Muzakki' },
]

function makeDemoData(year = CURRENT_YEAR) {
  const rows = [
    ['01-12', 'income', 'Zakat Fitrah', 'Keluarga Hidayat', 8500000, 'Dana Zakat', ''],
    ['02-16', 'income', 'Infak Bebas', 'Jamaah Jumat', 6200000, 'Tanpa Pembatasan', ''],
    ['03-09', 'income', 'Wakaf Permanen', 'Bapak Ahmad Fauzi', 15000000, 'Wakaf Permanen', ''],
    ['04-14', 'expense', 'Pembelian Operasional', 'Toko Berkah Jaya', 2400000, 'Tanpa Pembatasan', ''],
    ['05-07', 'income', 'Zakat Mal', 'Hamba Allah', 12000000, 'Dana Zakat', ''],
    ['06-25', 'expense', 'Kafalah Marbot', 'Marbot Masjid', 3000000, 'Tanpa Pembatasan', ''],
    ['07-18', 'income', 'Infak Terikat', 'Hamba Allah', 4800000, 'Program Renovasi', ''],
    ['08-11', 'distribution', 'Penyaluran ZIS', 'Ibu Siti Aminah', 2500000, 'Dana Zakat', ''],
    ['09-20', 'income', 'Sedekah', 'Jamaah Jumat', 3200000, 'Tanpa Pembatasan', ''],
    ['10-08', 'income', 'Wakaf Temporer', 'Bapak Ahmad Fauzi', 7500000, 'Wakaf Temporer', `${year + 1}-10-08`],
    ['11-16', 'expense', 'Pembelian Operasional', 'CV Sinar Bersih', 1800000, 'Tanpa Pembatasan', ''],
    ['12-19', 'income', 'Hibah', 'Hamba Allah', 5000000, 'Tanpa Pembatasan', ''],
  ].map(([date, type, category, party, amount, restriction, dueDate], index) => ({
    id: `demo-${index + 1}`,
    date: `${year}-${date}`,
    type,
    category,
    party,
    amount,
    restriction,
    dueDate,
    note: 'Transaksi contoh',
  }))
  return {
    mosqueName: 'MASJID AL-IKHLAS',
    transactions: rows,
    parties: PARTY_SEED,
    closedMonths: [],
  }
}

function money(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function shortDate(value) {
  if (!value) return '-'
  const date = new Date(`${value}T00:00:00`)
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function readSavedData() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return makeDemoData()
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.parties)) return makeDemoData()
    return { ...makeDemoData(), ...parsed }
  } catch (error) {
    console.error('Data SIA tidak dapat dibaca dari localStorage.', error)
    return makeDemoData()
  }
}

function transactionSign(tx) {
  return tx.type === 'income' ? 1 : -1
}

function transactionLabel(tx) {
  if (tx.type === 'distribution') return 'Penyaluran'
  return tx.type === 'income' ? 'Penerimaan' : 'Pengeluaran'
}

function journalFor(tx) {
  const info = CATEGORY_INFO[tx.category] || {}
  const counterAccount = tx.type === 'income'
    ? (tx.category === 'Wakaf Temporer' ? '2130' : info.account || '4240')
    : info.account || '5110'
  return tx.type === 'income'
    ? [
        { account: '1110', debit: tx.amount, credit: 0 },
        { account: counterAccount, debit: 0, credit: tx.amount },
      ]
    : [
        { account: counterAccount, debit: tx.amount, credit: 0 },
        { account: '1110', debit: 0, credit: tx.amount },
      ]
}

function Field({ label, children, className = '' }) {
      return <label className={`field ${className}`}><span>{label}</span>{children}</label>
}

function StatCard({ title, value, caption, icon: Icon, tone }) {
      return (
        <div className="stat-card">
          <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
          <div className="stat-text"><div className="stat-title">{title}</div><strong>{value}</strong><small>{caption}</small></div>
        </div>
      )
}

function ChartCard({ title, subtitle, children, action }) {
      return (
        <section className="card chart-card">
          <div className="section-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{action}</div>
          {children}
        </section>
      )
}

export default function App() {
  const [data, setData] = useState(readSavedData)
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [entryTab, setEntryTab] = useState('Penerimaan')
  const [selectedMonth, setSelectedMonth] = useState('all')
  const [selectedYear, setSelectedYear] = useState(String(CURRENT_YEAR))
  const [hideNames, setHideNames] = useState(false)
  const [editingMosque, setEditingMosque] = useState(false)
  const [mosqueDraft, setMosqueDraft] = useState(data.mosqueName)
  const [notice, setNotice] = useState('')
  const [newParty, setNewParty] = useState({ name: '', type: 'Donatur / Muzakki' })
  const [partyFilter, setPartyFilter] = useState('Semua')
  const [closeMonth, setCloseMonth] = useState(TODAY.slice(0, 7))
  const [receipt, setReceipt] = useState({
    date: TODAY,
    category: 'Zakat Fitrah',
    party: '',
    amount: '',
    restriction: 'Dana Zakat',
    dueDate: '',
    note: '',
  })
  const [expense, setExpense] = useState({
    date: TODAY,
    category: 'Pembelian Operasional',
    party: '',
    amount: '',
    restriction: 'Tanpa Pembatasan',
    note: '',
  })
  const [distribution, setDistribution] = useState({
    date: TODAY,
    category: 'Penyaluran ZIS',
    party: '',
    amount: '',
    amil: '',
    restriction: 'Dana Zakat',
    note: '',
  })
  const [zakatBase, setZakatBase] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('Data SIA tidak dapat disimpan ke localStorage.', error)
      // Storage errors need to be visible even though they are discovered during synchronization.
      // oxlint-disable-next-line react/set-state-in-effect
      setNotice('Penyimpanan lokal gagal. Periksa ruang penyimpanan browser Anda.')
    }
  }, [data])

  const years = useMemo(() => {
    const result = new Set([String(CURRENT_YEAR), selectedYear])
    data.transactions.forEach((tx) => result.add(tx.date.slice(0, 4)))
    return [...result].sort((a, b) => Number(b) - Number(a))
  }, [data.transactions, selectedYear])

  const filteredTransactions = useMemo(
    () => data.transactions.filter((tx) => tx.date.slice(0, 4) === selectedYear
      && (selectedMonth === 'all' || Number(tx.date.slice(5, 7)) === Number(selectedMonth))),
    [data.transactions, selectedMonth, selectedYear],
  )

  const totals = useMemo(() => {
    const income = filteredTransactions.filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0)
    const expenses = filteredTransactions.filter((tx) => tx.type !== 'income')
      .reduce((sum, tx) => sum + tx.amount, 0)
    const sumFund = (fund, type = null) => filteredTransactions
      .filter((tx) => CATEGORY_INFO[tx.category]?.fund === fund && (!type || tx.type === type))
      .reduce((sum, tx) => sum + tx.amount, 0)
    const activeParties = new Set(filteredTransactions.map((tx) => tx.party).filter(Boolean)).size
    const temporaryWaqf = sumFund('waqfTemporary', 'income')
      - sumFund('waqfTemporary', 'expense')
    return {
      income,
      expenses,
      cash: income - expenses,
      unrestricted: sumFund('unrestricted', 'income') - sumFund('unrestricted', 'expense'),
      zakat: sumFund('zakat', 'income') - sumFund('zakat', 'expense'),
      restricted: sumFund('restricted', 'income') - sumFund('restricted', 'expense'),
      waqfPermanent: sumFund('waqfPermanent', 'income') - sumFund('waqfPermanent', 'expense'),
      waqfTemporary: temporaryWaqf,
      activeParties,
    }
  }, [filteredTransactions])

  const monthlyData = useMemo(() => MONTHS.map((month, index) => {
    const monthTransactions = data.transactions.filter((tx) => tx.date.slice(0, 4) === selectedYear
      && Number(tx.date.slice(5, 7)) === index + 1)
    return {
      month: month.slice(0, 3),
      Pemasukan: monthTransactions.filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0),
      Pengeluaran: monthTransactions.filter((tx) => tx.type !== 'income')
        .reduce((sum, tx) => sum + tx.amount, 0),
    }
  }), [data.transactions, selectedYear])

  const thirdPartyChart = useMemo(() => {
    const byParty = new Map()
    filteredTransactions.forEach((tx) => {
      if (tx.party) byParty.set(tx.party, (byParty.get(tx.party) || 0) + tx.amount)
    })
    return [...byParty.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([name, value]) => ({ name: hideNames ? 'Hamba Allah' : name, value }))
  }, [filteredTransactions, hideNames])

  const categoryChart = useMemo(() => {
    const byCategory = new Map()
    filteredTransactions.forEach((tx) => byCategory.set(tx.category, (byCategory.get(tx.category) || 0) + tx.amount))
    return [...byCategory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([name, value]) => ({ name, value }))
  }, [filteredTransactions])

  const recentTransactions = useMemo(() => [...filteredTransactions]
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8), [filteredTransactions])

  const allIncome = data.transactions.filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0)
  const allOutflow = data.transactions.filter((tx) => tx.type !== 'income')
    .reduce((sum, tx) => sum + tx.amount, 0)
  const cashBalance = allIncome - allOutflow
  const fundValue = (fund, type) => data.transactions
    .filter((tx) => CATEGORY_INFO[tx.category]?.fund === fund && (!type || tx.type === type))
    .reduce((sum, tx) => sum + tx.amount * transactionSign(tx), 0)
  const restrictedBalance = fundValue('restricted') + fundValue('zakat')
  const permanentWaqfBalance = fundValue('waqfPermanent')
  const temporaryWaqfBalance = fundValue('waqfTemporary')
  const closedSet = new Set(data.closedMonths)
  const distributionIncome = filteredTransactions
    .filter((tx) => tx.category === 'Zakat Fitrah' || tx.category === 'Zakat Mal')
    .reduce((sum, tx) => sum + tx.amount, 0)
  const amilShare = Number(distribution.amil) || 0
  const isAmilOverLimit = distributionIncome > 0 && amilShare > distributionIncome * 0.125

  function updateTransaction(tx) {
    const monthKey = tx.date.slice(0, 7)
    if (closedSet.has(monthKey)) {
      setNotice(`Bulan ${monthKey} sudah ditutup. Buka periode lain atau reset data demo.`)
      return false
    }
    setData((current) => ({ ...current, transactions: [tx, ...current.transactions] }))
    setNotice('Transaksi berhasil dicatat dan jurnal berpasangan dibuat otomatis.')
    return true
  }

  function saveReceipt(event) {
    event.preventDefault()
    if (!receipt.amount || Number(receipt.amount) <= 0 || !receipt.date) return
    if (receipt.category === 'Wakaf Temporer' && !receipt.dueDate) {
      setNotice('Tanggal jatuh tempo wakaf temporer wajib diisi.')
      return
    }
    const tx = {
      ...receipt,
      id: `tx-${Date.now()}`,
      type: 'income',
      amount: Number(receipt.amount),
      note: receipt.note || `Penerimaan ${receipt.category}`,
    }
    if (updateTransaction(tx)) setReceipt((current) => ({ ...current, amount: '', party: '', note: '' }))
  }

  function saveExpense(event) {
    event.preventDefault()
    if (!expense.amount || Number(expense.amount) <= 0 || !expense.date) return
    const tx = {
      ...expense,
      id: `tx-${Date.now()}`,
      type: 'expense',
      amount: Number(expense.amount),
      note: expense.note || expense.category,
    }
    if (updateTransaction(tx)) setExpense((current) => ({ ...current, amount: '', party: '', note: '' }))
  }

  function saveDistribution(event) {
    event.preventDefault()
    if (!distribution.amount || Number(distribution.amount) <= 0 || !distribution.date) return
    const tx = {
      ...distribution,
      id: `tx-${Date.now()}`,
      type: 'distribution',
      amount: Number(distribution.amount),
      note: distribution.note || distribution.category,
    }
    if (updateTransaction(tx)) setDistribution((current) => ({ ...current, amount: '', amil: '', party: '', note: '' }))
  }

  function saveMosqueName() {
    const cleaned = mosqueDraft.trim()
    if (!cleaned) {
      setMosqueDraft(data.mosqueName)
      setEditingMosque(false)
      return
    }
    setData((current) => ({ ...current, mosqueName: cleaned }))
    setEditingMosque(false)
  }

  function resetDemo() {
    if (!window.confirm('Reset seluruh transaksi dan pihak ketiga ke data demo?')) return
    const fresh = makeDemoData(CURRENT_YEAR)
    setData(fresh)
    setSelectedMonth('all')
    setSelectedYear(String(CURRENT_YEAR))
    setNotice('Data demo berhasil dipulihkan.')
  }

  function addParty(event) {
    event.preventDefault()
    const name = newParty.name.trim()
    if (!name) return
    if (data.parties.some((party) => party.name.toLowerCase() === name.toLowerCase())) {
      setNotice('Nama pihak ketiga sudah terdaftar.')
      return
    }
    setData((current) => ({
      ...current,
      parties: [...current.parties, { id: `party-${Date.now()}`, ...newParty, name }],
    }))
    setNewParty((current) => ({ ...current, name: '' }))
    setNotice('Pihak ketiga berhasil ditambahkan.')
  }

  function closeBooks() {
    const monthKey = closeMonth
    if (!monthKey) return
    if (closedSet.has(monthKey)) {
      setNotice(`Periode ${monthKey} sudah ditutup sebelumnya.`)
      return
    }
    if (!window.confirm(`Tutup buku untuk periode ${monthKey}? Transaksi baru pada bulan ini akan dikunci.`)) return
    setData((current) => ({ ...current, closedMonths: [...current.closedMonths, monthKey].sort() }))
    setNotice(`Tutup buku periode ${monthKey} berhasil.`)
  }

  function exportCsv() {
    const header = ['Tanggal', 'Jenis', 'Kategori', 'Pihak Ketiga', 'Nominal', 'Pembatasan', 'Jatuh Tempo', 'Keterangan']
    const rows = data.transactions.map((tx) => [
      tx.date, transactionLabel(tx), tx.category, tx.party, tx.amount, tx.restriction, tx.dueDate || '', tx.note,
    ])
    const csv = [header, ...rows].map((row) => row.map((field) => `"${String(field ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `laporan-sia-masjid-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    setNotice('Laporan CSV berhasil diunduh.')
  }

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Form Pencatatan', icon: PlusCircle },
    { name: 'Jurnal Umum', icon: BookOpen },
    { name: 'Pihak Ketiga', icon: Users },
    { name: 'Laporan Keuangan', icon: FileSpreadsheet },
  ]
  const entryTabs = ['Penerimaan', 'Pembelian', 'Penggajian', 'Penyaluran']
  const inputOptions = (items) => items.map((item) => <option key={item} value={item}>{item}</option>)

  return (
    <div className="app-shell">
      <style>{`
        :root { font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #253044; background: #F3EFEA; font-synthesis: none; text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased; }
        * { box-sizing: border-box; }
        body { margin: 0; min-width: 320px; background: #F3EFEA; }
        #root { width: 100%; max-width: none; min-height: 100vh; margin: 0; border: 0; display: block; text-align: left; }
        button, input, select, textarea { font: inherit; }
        button { cursor: pointer; }
        .app-shell { display: flex; min-height: 100vh; background: #F3EFEA; }
        .sidebar { width: 244px; flex: 0 0 244px; background: #EAE4DC; padding: 27px 16px 18px; display: flex; flex-direction: column; border-right: 1px solid #ded7cf; }
        .brand { display: flex; align-items: center; gap: 12px; padding: 0 10px 28px; }
        .brand-mark { width: 42px; height: 42px; border-radius: 14px; background: #1E293B; color: white; display: grid; place-items: center; flex: 0 0 auto; }
        .brand-copy { min-width: 0; }
        .brand-copy b { display: block; font-size: 13px; letter-spacing: .045em; color: #1E293B; line-height: 1.4; }
        .brand-copy span { display: block; color: #7a7a78; font-size: 10px; letter-spacing: .06em; margin-top: 3px; }
        .nav-label { color: #92908c; text-transform: uppercase; font-size: 10px; letter-spacing: .12em; font-weight: 700; padding: 8px 12px 10px; }
        .nav-list { display: grid; gap: 5px; }
        .nav-button { border: 0; color: #6d6c69; background: transparent; padding: 11px 12px; display: flex; gap: 12px; align-items: center; text-align: left; border-radius: 9px; font-size: 12px; font-weight: 600; transition: .18s ease; }
        .nav-button:hover { background: rgba(255,255,255,.55); color: #1E293B; }
        .nav-button.active { background: #1E293B; color: #fff; box-shadow: 0 6px 12px #1e293b1c; }
        .side-spacer { flex: 1; }
        .side-note { padding: 14px; border-radius: 12px; background: rgba(255,255,255,.5); border: 1px solid #ffffff80; margin: 18px 2px 12px; }
        .side-note-title { display: flex; align-items: center; gap: 7px; color: #1E293B; font-weight: 700; font-size: 11px; }
        .side-note p { color: #8a8884; font-size: 10px; line-height: 1.5; margin: 8px 0 0; }
        .reset-button { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; border: 1px solid #d5cec5; background: transparent; color: #716e69; padding: 10px; border-radius: 8px; font-size: 11px; font-weight: 650; }
        .reset-button:hover { background: #fff; color: #1E293B; }
        .main-area { flex: 1; min-width: 0; padding: 28px 34px 40px; }
        .topbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; }
        .breadcrumbs { color: #92908d; font-size: 11px; }
        .breadcrumbs b { color: #344055; font-weight: 700; }
        .top-actions { display: flex; align-items: center; gap: 9px; }
        .period-control { display: flex; gap: 8px; }
        .control-select, .field input, .field select, .field textarea { border: 1px solid #e3e5e8; background: #fff; border-radius: 7px; outline: none; color: #344055; }
        .control-select { padding: 8px 10px; font-size: 11px; min-width: 104px; }
        .control-select:focus, .field input:focus, .field select:focus, .field textarea:focus { border-color: #94a3b8; box-shadow: 0 0 0 3px #1e293b0c; }
        .avatar { height: 34px; width: 34px; display: grid; place-items: center; color: #fff; background: #2A9D8F; border-radius: 50%; font-size: 11px; font-weight: 800; margin-left: 3px; }
        .page-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 15px; margin-bottom: 20px; }
        .page-heading h1 { font-size: 23px; letter-spacing: -.04em; line-height: 1.2; margin: 0; color: #1E293B; font-weight: 750; }
        .page-heading p { color: #8a8b8b; margin: 6px 0 0; font-size: 11px; }
        .page-actions { display: flex; gap: 8px; }
        .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 7px; padding: 9px 13px; font-size: 11px; font-weight: 700; }
        .button.primary { background: #1E293B; color: #fff; }
        .button.primary:hover { background: #334155; }
        .button.secondary { background: #fff; color: #39465a; border: 1px solid #e3e5e8; }
        .button.secondary:hover { border-color: #cbd5e1; }
        .button.teal { background: #e3f3f0; color: #187d72; }
        .card { background: #fff; border: 1px solid #E2E8F0; border-radius: 11px; box-shadow: 0 2px 8px #1e293b05; }
        .stats-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
        .stat-card { display: flex; align-items: flex-start; gap: 10px; min-height: 100px; padding: 14px 12px; background: #fff; border: 1px solid #E2E8F0; border-radius: 10px; min-width: 0; }
        .stat-icon { height: 32px; width: 32px; flex: 0 0 32px; display: grid; place-items: center; border-radius: 9px; }
        .stat-icon.navy { background: #edf0f5; color: #1E293B; }
        .stat-icon.teal { background: #e6f4f1; color: #2A9D8F; }
        .stat-icon.gold { background: #fbf3dd; color: #b78920; }
        .stat-icon.coral { background: #fff0ec; color: #E76F51; }
        .stat-text { min-width: 0; }
        .stat-title { font-size: 9px; line-height: 1.35; color: #838995; min-height: 25px; font-weight: 600; }
        .stat-text strong { display: block; color: #1E293B; font-size: 14px; white-space: nowrap; letter-spacing: -.03em; margin: 4px 0 3px; }
        .stat-text small { font-size: 9px; color: #a4a7ad; white-space: nowrap; }
        .charts-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 15px; }
        .chart-card { min-width: 0; padding: 17px 17px 10px; }
        .section-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
        .section-heading h3 { margin: 0; color: #1E293B; font-size: 12px; font-weight: 750; }
        .section-heading p { color: #9a9da4; font-size: 9px; margin: 5px 0 0; }
        .chart-wrap { height: 260px; width: 100%; margin-top: 10px; }
        .chart-wrap .recharts-cartesian-axis-tick-value { fill: #9399a4; font-size: 9px; }
        .chart-wrap .recharts-legend-item-text { color: #687386 !important; font-size: 9px; }
        .mask-button { display: flex; align-items: center; gap: 5px; color: #737d8b; border: 1px solid #e8eaed; background: #fff; border-radius: 6px; padding: 6px 8px; font-size: 9px; }
        .table-card { overflow: hidden; }
        .table-toolbar { padding: 16px 18px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #edf0f2; }
        .table-toolbar h3 { margin: 0; color: #1E293B; font-size: 12px; }
        .table-toolbar p { color: #9a9da4; font-size: 9px; margin: 4px 0 0; }
        .table-scroll { overflow-x: auto; }
        table { border-collapse: collapse; width: 100%; min-width: 650px; }
        thead { background: #1E293B; color: #fff; }
        th { text-align: left; padding: 10px 14px; font-size: 9px; letter-spacing: .02em; font-weight: 650; white-space: nowrap; }
        td { color: #596273; padding: 10px 14px; border-bottom: 1px solid #f0f1f3; font-size: 10px; white-space: nowrap; }
        tbody tr:last-child td { border-bottom: 0; }
        tbody tr:hover { background: #fafbfc; }
        .amount { color: #1E293B; font-weight: 700; }
        .badge { display: inline-flex; align-items: center; border-radius: 20px; padding: 4px 7px; font-size: 8px; font-weight: 700; }
        .badge.income { color: #187d72; background: #e8f5f2; }
        .badge.expense { color: #ae5745; background: #fff0ec; }
        .badge.distribution { color: #9a7519; background: #fbf4df; }
        .muted { color: #969ba4; }
        .notice { display: flex; gap: 8px; align-items: center; padding: 10px 12px; border-radius: 8px; background: #edf7f4; color: #28776b; font-size: 10px; margin-bottom: 14px; }
        .notice.warning { background: #fff5e3; color: #986c12; }
        .subtabs { display: flex; gap: 5px; padding: 5px; background: #e9e5e0; border-radius: 9px; width: fit-content; margin-bottom: 16px; }
        .subtab { border: 0; border-radius: 6px; background: transparent; color: #787a7c; font-size: 10px; font-weight: 700; padding: 9px 14px; }
        .subtab.active { color: #1E293B; background: #fff; box-shadow: 0 1px 3px #1e293b12; }
        .form-layout { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(260px, .75fr); gap: 15px; align-items: start; }
        .form-card { padding: 20px; }
        .form-card h3 { margin: 0; font-size: 13px; color: #1E293B; }
        .form-card > p { margin: 6px 0 17px; color: #9297a0; font-size: 10px; }
        .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
        .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .field > span { color: #5f6877; font-size: 10px; font-weight: 650; }
        .field input, .field select, .field textarea { width: 100%; padding: 9px 10px; font-size: 11px; }
        .field textarea { min-height: 72px; resize: vertical; }
        .field.full { grid-column: 1 / -1; }
        .form-footer { display: flex; justify-content: flex-end; margin-top: 17px; padding-top: 15px; border-top: 1px solid #edf0f2; }
        .info-panel { padding: 17px; }
        .info-panel h3 { font-size: 12px; color: #1E293B; margin: 0 0 8px; }
        .info-panel > p { color: #858b96; font-size: 10px; line-height: 1.6; margin: 0; }
        .account-note { margin-top: 15px; padding: 11px; background: #f7f8fa; border-radius: 8px; color: #6e7785; font-size: 9px; line-height: 1.7; }
        .account-note b { color: #1E293B; }
        .warning-box { display: flex; gap: 8px; padding: 11px; color: #9a6b13; background: #fff5e3; border: 1px solid #f4e2b8; border-radius: 8px; font-size: 10px; line-height: 1.5; margin-top: 13px; }
        .calculator { margin-top: 16px; padding-top: 15px; border-top: 1px solid #edf0f2; }
        .calculator-result { background: #eaf5f2; padding: 11px; margin-top: 10px; border-radius: 7px; color: #28776b; font-size: 10px; }
        .report-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; margin-bottom: 15px; }
        .report-card { padding: 18px; min-width: 0; }
        .report-card h3 { color: #1E293B; font-size: 13px; margin: 0 0 3px; }
        .report-card > p { color: #969ba4; font-size: 9px; margin: 0 0 14px; }
        .report-row { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid #eff1f3; color: #687282; font-size: 10px; }
        .report-row:last-child { border-bottom: 0; }
        .report-row strong { color: #1E293B; }
        .report-row.total { margin-top: 3px; border-top: 1px solid #cfd5dc; font-weight: 750; color: #1E293B; }
        .report-title { color: #1E293B; font-weight: 750; font-size: 11px; margin: 12px 0 6px; }
        .report-toolbar { margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
        .report-tools { display: flex; gap: 8px; }
        .closing-panel { margin-top: 15px; padding: 17px 19px; display: flex; align-items: center; justify-content: space-between; gap: 15px; }
        .closing-panel h3 { margin: 0; font-size: 12px; color: #1E293B; }
        .closing-panel p { margin: 5px 0 0; color: #9297a0; font-size: 9px; }
        .close-controls { display: flex; gap: 8px; align-items: center; }
        .closed-pill { display: inline-flex; gap: 5px; align-items: center; padding: 5px 8px; color: #28776b; background: #e8f5f2; border-radius: 20px; font-size: 9px; font-weight: 700; }
        .party-layout { display: grid; grid-template-columns: minmax(0, 1fr) 275px; gap: 15px; align-items: start; }
        .party-form { padding: 17px; }
        .party-form h3 { font-size: 12px; color: #1E293B; margin: 0 0 14px; }
        .party-form .field { margin-bottom: 12px; }
        .party-count { display: inline-flex; padding: 5px 8px; background: #eef1f5; color: #596273; border-radius: 20px; font-size: 9px; font-weight: 700; }
        .empty-state { padding: 25px; text-align: center; color: #9297a0; font-size: 11px; }
        .editable-name { border: 0; padding: 0; color: inherit; background: transparent; text-align: left; cursor: pointer; font: inherit; font-weight: inherit; }
        .editable-name:hover { text-decoration: underline; text-decoration-style: dotted; text-underline-offset: 3px; }
        .name-edit { width: 100%; border: 1px solid #d4dbe3; padding: 5px; border-radius: 5px; font-weight: 700; color: #1E293B; }
        @media (max-width: 1250px) { .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .main-area { padding-inline: 24px; } }
        @media (max-width: 900px) { .sidebar { width: 72px; flex-basis: 72px; padding-inline: 9px; } .brand { padding-inline: 5px; justify-content: center; } .brand-copy, .nav-label, .nav-button span, .side-note, .reset-button span { display: none; } .nav-button { justify-content: center; padding: 12px 4px; } .reset-button { height: 38px; padding: 0; } .main-area { padding: 22px 18px 30px; } .form-layout, .party-layout { grid-template-columns: minmax(0, 1fr); } .party-form { grid-row: 1; } }
        @media (max-width: 650px) { .main-area { padding: 15px 12px 25px; } .topbar { align-items: flex-start; flex-direction: column; margin-bottom: 18px; } .top-actions { width: 100%; justify-content: space-between; } .page-heading { align-items: flex-start; flex-direction: column; } .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .stat-card { padding: 11px 9px; gap: 7px; min-height: 91px; } .stat-icon { height: 28px; width: 28px; flex-basis: 28px; } .stat-text strong { font-size: 12px; } .charts-grid, .report-grid { grid-template-columns: minmax(0, 1fr); } .chart-card { padding-inline: 12px; } .subtabs { width: 100%; overflow-x: auto; } .subtab { white-space: nowrap; padding-inline: 10px; } .form-card { padding: 15px; } .form-grid { grid-template-columns: minmax(0, 1fr); } .field.full { grid-column: auto; } .report-toolbar, .closing-panel { align-items: flex-start; flex-direction: column; } .report-tools { width: 100%; } .close-controls { flex-wrap: wrap; } .page-actions { width: 100%; } }
        @media print { body, .app-shell { background: #fff !important; } .sidebar, .topbar, .page-actions, .report-toolbar, .closing-panel, .notice { display: none !important; } .main-area { padding: 0; } .card, .stat-card { box-shadow: none; break-inside: avoid; } .report-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Building2 size={21} /></div>
          <div className="brand-copy">
            {editingMosque ? (
              <input
                autoFocus
                className="name-edit"
                value={mosqueDraft}
                onChange={(event) => setMosqueDraft(event.target.value)}
                onBlur={saveMosqueName}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') saveMosqueName()
                  if (event.key === 'Escape') { setMosqueDraft(data.mosqueName); setEditingMosque(false) }
                }}
                aria-label="Nama masjid"
              />
            ) : (
              <button className="editable-name" onClick={() => { setMosqueDraft(data.mosqueName); setEditingMosque(true) }}>
                {data.mosqueName || 'MASJID AL-IKHLAS (Klik untuk ubah)'}
              </button>
            )}
            <span>SISTEM INFORMASI AKUNTANSI</span>
          </div>
        </div>
        <div className="nav-label">Menu utama</div>
        <nav className="nav-list" aria-label="Menu utama">
          {navItems.map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-button ${activeTab === name ? 'active' : ''}`} onClick={() => { setActiveTab(name); setNotice('') }}>
              <Icon size={17} strokeWidth={1.9} /><span>{name}</span>
            </button>
          ))}
        </nav>
        <div className="side-spacer" />
        <div className="side-note">
          <div className="side-note-title"><Lock size={13} /> Akuntansi Syariah</div>
          <p>Pelaporan mengacu ISAK 35, PSAK 109, dan PSAK 112.</p>
        </div>
        <button className="reset-button" onClick={resetDemo}><TrendingUp size={14} /><span>Reset Data Demo</span></button>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div className="breadcrumbs">SIA Masjid <span> / </span><b>{activeTab}</b></div>
          <div className="top-actions">
            <div className="period-control">
              <select className="control-select" aria-label="Filter bulan" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
                <option value="all">Semua bulan</option>
                {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
              </select>
              <select className="control-select" aria-label="Filter tahun" value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>
                {years.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </div>
            <div className="avatar" title="Administrator">AD</div>
          </div>
        </div>

        {notice && <div className={`notice ${notice.toLowerCase().includes('gagal') || notice.toLowerCase().includes('wajib') || notice.toLowerCase().includes('sudah ditutup') ? 'warning' : ''}`}>
          {notice.toLowerCase().includes('gagal') || notice.toLowerCase().includes('wajib') ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
          {notice}
        </div>}

        {activeTab === 'Dashboard' && (
          <>
            <div className="page-heading">
              <div><h1>Ringkasan Keuangan</h1><p>Pantau amanah dan aktivitas keuangan masjid dalam satu tampilan.</p></div>
              <div className="page-actions">
                <button className="button secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button>
                <button className="button primary" onClick={() => { setActiveTab('Form Pencatatan'); setEntryTab('Penerimaan') }}><PlusCircle size={14} /> Catat Transaksi</button>
              </div>
            </div>
            <div className="stats-grid">
              <StatCard title="Total Saldo Kas" value={money(totals.cash)} caption={`${selectedMonth === 'all' ? 'Tahun' : MONTHS[Number(selectedMonth) - 1]} ${selectedYear}`} icon={Wallet} tone="navy" />
              <StatCard title="Kas Operasional Bebas" value={money(totals.unrestricted)} caption="Tanpa pembatasan" icon={TrendingUp} tone="teal" />
              <StatCard title="Kas Zakat PSAK 109" value={money(totals.zakat)} caption="Saldo dana zakat" icon={Users} tone="gold" />
              <StatCard title="Kas Infak Terikat" value={money(totals.restricted)} caption="Dengan pembatasan" icon={BookOpen} tone="coral" />
              <StatCard title="Dana Wakaf Permanen & Temporer" value={money(totals.waqfPermanent + totals.waqfTemporary)} caption="PSAK 112" icon={Building2} tone="teal" />
              <StatCard title="Total Pihak Ketiga Aktif" value={String(totals.activeParties)} caption="Pihak bertransaksi" icon={Users} tone="navy" />
            </div>

            <div className="charts-grid">
              <ChartCard title="Arus Kas Bulanan" subtitle={`Pemasukan dan pengeluaran tahun ${selectedYear}`}>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={monthlyData} margin={{ top: 8, right: 4, left: -14, bottom: 0 }}>
                      <CartesianGrid stroke="#edf0f2" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${(value / 1000000).toFixed(0)}jt`} />
                      <Tooltip formatter={(value) => money(value)} />
                      <Legend />
                      <Bar dataKey="Pemasukan" fill={TEAL} radius={[4, 4, 0, 0]} maxBarSize={18} />
                      <Bar dataKey="Pengeluaran" fill={CORAL} radius={[4, 4, 0, 0]} maxBarSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <ChartCard title="Rasio Pemasukan vs Pengeluaran" subtitle="Komposisi transaksi pada periode terpilih">
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={[{ name: 'Pemasukan', value: totals.income }, { name: 'Pengeluaran', value: totals.expenses }]} dataKey="value" nameKey="name" innerRadius={66} outerRadius={91} paddingAngle={4} stroke="none">
                        <Cell fill={TEAL} /><Cell fill={CORAL} />
                      </Pie>
                      <Tooltip formatter={(value) => money(value)} />
                      <Legend verticalAlign="bottom" height={26} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <ChartCard
                title="Top Pihak Ketiga"
                subtitle="Berdasarkan nilai transaksi tertinggi"
                action={<button className="mask-button" onClick={() => setHideNames((current) => !current)}>{hideNames ? <Eye size={12} /> : <EyeOff size={12} />}{hideNames ? 'Tampilkan nama' : 'Sensor nama'}</button>}
              >
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={thirdPartyChart} layout="vertical" margin={{ top: 5, right: 8, left: 8, bottom: 5 }}>
                      <CartesianGrid stroke="#edf0f2" strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="name" width={95} axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value) => money(value)} />
                      <Bar dataKey="value" fill={NAVY} radius={[0, 4, 4, 0]} maxBarSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <ChartCard title="Aktivitas / Pos Tertinggi" subtitle="Nilai transaksi berdasarkan pos dana">
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={categoryChart} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                      <CartesianGrid stroke="#edf0f2" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={48} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${(value / 1000000).toFixed(0)}jt`} />
                      <Tooltip formatter={(value) => money(value)} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={34}>
                        {categoryChart.map((entry, index) => <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            <section className="card table-card">
              <div className="table-toolbar"><div><h3>8 Transaksi Terbaru</h3><p>Aktivitas keuangan pada periode terpilih</p></div><span className="party-count">{recentTransactions.length} transaksi</span></div>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Tanggal</th><th>Transaksi</th><th>Kategori / Pos</th><th>Pihak Ketiga</th><th>Nominal</th><th>Status</th></tr></thead>
                  <tbody>{recentTransactions.length ? recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{shortDate(tx.date)}</td><td>{tx.note || tx.category}</td><td>{tx.category}</td><td>{tx.party || '-'}</td>
                      <td className="amount">{tx.type === 'income' ? '+' : '-'}{money(tx.amount)}</td>
                      <td><span className={`badge ${tx.type}`}>{transactionLabel(tx)}</span></td>
                    </tr>
                  )) : <tr><td colSpan="6" className="empty-state">Tidak ada transaksi pada periode ini.</td></tr>}</tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === 'Form Pencatatan' && (
          <>
            <div className="page-heading"><div><h1>Form Pencatatan</h1><p>Catat penerimaan, pengeluaran, penggajian, dan penyaluran dana amanah.</p></div></div>
            <div className="subtabs">
              {entryTabs.map((tab) => <button key={tab} className={`subtab ${entryTab === tab ? 'active' : ''}`} onClick={() => setEntryTab(tab)}>{tab}</button>)}
            </div>
            {entryTab === 'Penerimaan' && (
              <div className="form-layout">
                <form className="card form-card" onSubmit={saveReceipt}>
                  <h3>Pencatatan Penerimaan</h3><p>Pilih jenis dana agar pencatatan mengikuti klasifikasi syariah.</p>
                  <div className="form-grid">
                    <Field label="Tanggal"><input type="date" required value={receipt.date} onChange={(event) => setReceipt({ ...receipt, date: event.target.value })} /></Field>
                    <Field label="Jenis penerimaan"><select value={receipt.category} onChange={(event) => {
                      const category = event.target.value
                      const defaults = { 'Zakat Fitrah': 'Dana Zakat', 'Zakat Mal': 'Dana Zakat', 'Infak Bebas': 'Tanpa Pembatasan', 'Infak Terikat': 'Dengan Pembatasan', Sedekah: 'Tanpa Pembatasan', Hibah: 'Tanpa Pembatasan', 'Wakaf Permanen': 'Wakaf Permanen', 'Wakaf Temporer': 'Wakaf Temporer' }
                      setReceipt({ ...receipt, category, restriction: defaults[category], dueDate: category === 'Wakaf Temporer' ? receipt.dueDate : '' })
                    }}>{inputOptions(['Zakat Fitrah', 'Zakat Mal', 'Infak Bebas', 'Infak Terikat', 'Sedekah', 'Hibah', 'Wakaf Permanen', 'Wakaf Temporer'])}</select></Field>
                    <Field label="Donatur / Muzakki / Wakif"><input list="party-options" value={receipt.party} onChange={(event) => setReceipt({ ...receipt, party: event.target.value })} placeholder="Nama pihak ketiga" /><datalist id="party-options">{data.parties.map((party) => <option key={party.id} value={party.name} />)}</datalist></Field>
                    <Field label="Nominal (Rp)"><input type="number" required min="1" value={receipt.amount} onChange={(event) => setReceipt({ ...receipt, amount: event.target.value })} placeholder="Contoh: 500000" /></Field>
                    <Field label="Klasifikasi dana"><select value={receipt.restriction} onChange={(event) => setReceipt({ ...receipt, restriction: event.target.value })}>{inputOptions(['Dana Zakat', 'Tanpa Pembatasan', 'Dengan Pembatasan', 'Wakaf Permanen', 'Wakaf Temporer'])}</select></Field>
                    {receipt.category === 'Wakaf Temporer' && <Field label="Jatuh tempo pengembalian"><input type="date" required value={receipt.dueDate} onChange={(event) => setReceipt({ ...receipt, dueDate: event.target.value })} /></Field>}
                    <Field label="Keterangan" className="full"><input value={receipt.note} onChange={(event) => setReceipt({ ...receipt, note: event.target.value })} placeholder="Catatan transaksi (opsional)" /></Field>
                  </div>
                  <div className="form-footer"><button className="button primary" type="submit"><PlusCircle size={14} /> Simpan Penerimaan</button></div>
                </form>
                <aside className="card info-panel">
                  <h3>Panduan akun otomatis</h3><p>Transaksi dicatat berpasangan dengan debit Kas dan kredit sesuai jenis dana.</p>
                  <div className="account-note"><b>4110–4120</b> · Dana Zakat<br /><b>4210–4240</b> · Infak, sedekah & hibah<br /><b>3310</b> · Wakaf permanen<br /><b>2130</b> · Utang wakaf temporer</div>
                  {receipt.category === 'Wakaf Temporer' && <div className="warning-box"><AlertTriangle size={15} /> Wakaf temporer diakui sebagai kewajiban dan perlu tanggal jatuh tempo.</div>}
                </aside>
              </div>
            )}
            {entryTab === 'Pembelian' && (
              <div className="form-layout">
                <form className="card form-card" onSubmit={saveExpense}>
                  <h3>Pembelian Barang / Jasa Vendor</h3><p>Catat pengadaan dan biaya operasional masjid.</p>
                  <div className="form-grid">
                    <Field label="Tanggal"><input type="date" required value={expense.date} onChange={(event) => setExpense({ ...expense, date: event.target.value })} /></Field>
                    <Field label="Jenis beban"><select value={expense.category} onChange={(event) => setExpense({ ...expense, category: event.target.value })}>{inputOptions(['Pembelian Operasional', 'Santunan'])}</select></Field>
                    <Field label="Vendor / Toko"><input list="party-options" value={expense.party} onChange={(event) => setExpense({ ...expense, party: event.target.value })} placeholder="Nama vendor" /></Field>
                    <Field label="Nominal (Rp)"><input type="number" required min="1" value={expense.amount} onChange={(event) => setExpense({ ...expense, amount: event.target.value })} placeholder="Contoh: 250000" /></Field>
                    <Field label="Sumber dana"><select value={expense.restriction} onChange={(event) => setExpense({ ...expense, restriction: event.target.value })}>{inputOptions(['Tanpa Pembatasan', 'Dengan Pembatasan', 'Dana Zakat'])}</select></Field>
                    <Field label="Keterangan"><input value={expense.note} onChange={(event) => setExpense({ ...expense, note: event.target.value })} placeholder="Barang / jasa yang dibeli" /></Field>
                  </div>
                  <div className="form-footer"><button className="button primary" type="submit"><PlusCircle size={14} /> Simpan Pembelian</button></div>
                </form>
                <aside className="card info-panel"><h3>Jurnal pembelian</h3><p>Pembelian dicatat sebagai beban dan mengurangi saldo kas pada sumber dana yang dipilih.</p><div className="account-note"><b>Debit 5110</b> · Beban Operasional<br /><b>Kredit 1110</b> · Kas dan Bank<br /><br />Jurnal otomatis tampil di menu Jurnal Umum.</div></aside>
              </div>
            )}
            {entryTab === 'Penggajian' && (
              <div className="form-layout">
                <form className="card form-card" onSubmit={(event) => {
                  event.preventDefault()
                  const tx = { ...expense, id: `tx-${Date.now()}`, type: 'expense', category: 'Kafalah Marbot', amount: Number(expense.amount), party: expense.party || 'Marbot Masjid', note: expense.note || 'Kafalah / penggajian marbot' }
                  if (!expense.amount || Number(expense.amount) <= 0) return
                  if (updateTransaction(tx)) setExpense((current) => ({ ...current, amount: '', note: '' }))
                }}>
                  <h3>Penggajian / Kafalah Marbot</h3><p>Catat kafalah pengurus masjid sesuai periode pembayaran.</p>
                  <div className="form-grid">
                    <Field label="Tanggal pembayaran"><input type="date" required value={expense.date} onChange={(event) => setExpense({ ...expense, date: event.target.value })} /></Field>
                    <Field label="Penerima"><input list="party-options" value={expense.party} onChange={(event) => setExpense({ ...expense, party: event.target.value })} placeholder="Nama marbot / pengurus" /></Field>
                    <Field label="Nominal (Rp)"><input type="number" required min="1" value={expense.amount} onChange={(event) => setExpense({ ...expense, amount: event.target.value })} placeholder="Contoh: 1500000" /></Field>
                    <Field label="Sumber dana"><select value={expense.restriction} onChange={(event) => setExpense({ ...expense, restriction: event.target.value })}>{inputOptions(['Tanpa Pembatasan', 'Dengan Pembatasan'])}</select></Field>
                    <Field label="Keterangan" className="full"><input value={expense.note} onChange={(event) => setExpense({ ...expense, note: event.target.value })} placeholder="Periode / keterangan pembayaran" /></Field>
                  </div>
                  <div className="form-footer"><button className="button primary" type="submit"><PlusCircle size={14} /> Simpan Penggajian</button></div>
                </form>
                <aside className="card info-panel"><h3>Pengakuan beban</h3><p>Kafalah dicatat sebagai beban pengelolaan dan mengurangi kas operasional tanpa pembatasan.</p><div className="account-note"><b>Debit 5120</b> · Beban Kafalah Marbot<br /><b>Kredit 1110</b> · Kas dan Bank</div></aside>
              </div>
            )}
            {entryTab === 'Penyaluran' && (
              <div className="form-layout">
                <form className="card form-card" onSubmit={saveDistribution}>
                  <h3>Penyaluran ZIS / Santunan</h3><p>Catat dana yang disalurkan kepada mustahik atau penerima manfaat.</p>
                  <div className="form-grid">
                    <Field label="Tanggal"><input type="date" required value={distribution.date} onChange={(event) => setDistribution({ ...distribution, date: event.target.value })} /></Field>
                    <Field label="Jenis penyaluran"><select value={distribution.category} onChange={(event) => setDistribution({ ...distribution, category: event.target.value, restriction: event.target.value === 'Penyaluran ZIS' ? 'Dana Zakat' : 'Tanpa Pembatasan' })}>{inputOptions(['Penyaluran ZIS', 'Santunan'])}</select></Field>
                    <Field label="Mustahik / penerima"><input list="party-options" value={distribution.party} onChange={(event) => setDistribution({ ...distribution, party: event.target.value })} placeholder="Nama penerima" /></Field>
                    <Field label="Nominal disalurkan (Rp)"><input type="number" required min="1" value={distribution.amount} onChange={(event) => setDistribution({ ...distribution, amount: event.target.value })} placeholder="Contoh: 500000" /></Field>
                    <Field label="Alokasi hak amil (Rp)"><input type="number" min="0" value={distribution.amil} onChange={(event) => setDistribution({ ...distribution, amil: event.target.value })} placeholder="Opsional" /></Field>
                    <Field label="Sumber dana"><select value={distribution.restriction} onChange={(event) => setDistribution({ ...distribution, restriction: event.target.value })}>{inputOptions(['Dana Zakat', 'Dengan Pembatasan', 'Tanpa Pembatasan'])}</select></Field>
                    <Field label="Keterangan" className="full"><input value={distribution.note} onChange={(event) => setDistribution({ ...distribution, note: event.target.value })} placeholder="Tujuan penyaluran" /></Field>
                  </div>
                  {isAmilOverLimit && <div className="warning-box"><AlertTriangle size={15} /> Alokasi hak amil melebihi 12,5% dari penerimaan zakat pada periode aktif. Pastikan sesuai ketentuan dan kebijakan amil.</div>}
                  <div className="form-footer"><button className="button primary" type="submit"><PlusCircle size={14} /> Simpan Penyaluran</button></div>
                </form>
                <aside className="card info-panel">
                  <h3>Kalkulator zakat 2,5%</h3><p>Estimasi zakat maal dari nilai harta yang dimasukkan.</p>
                  <div className="calculator">
                    <Field label="Nilai harta (Rp)"><input type="number" min="0" value={zakatBase} onChange={(event) => setZakatBase(event.target.value)} placeholder="Contoh: 100000000" /></Field>
                    <div className="calculator-result">Estimasi zakat: <b>{money((Number(zakatBase) || 0) * 0.025)}</b></div>
                  </div>
                  <div className="account-note">Penerimaan zakat periode aktif: <b>{money(distributionIncome)}</b><br />Batas indikator hak amil 12,5%: <b>{money(distributionIncome * 0.125)}</b></div>
                </aside>
              </div>
            )}
          </>
        )}

        {activeTab === 'Jurnal Umum' && (
          <>
            <div className="page-heading"><div><h1>Jurnal Umum</h1><p>Jurnal berpasangan dibuat otomatis untuk setiap transaksi.</p></div><div className="page-actions"><button className="button secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button></div></div>
            <section className="card table-card">
              <div className="table-toolbar"><div><h3>Daftar Jurnal Berpasangan</h3><p>Periode {selectedMonth === 'all' ? `tahun ${selectedYear}` : `${MONTHS[Number(selectedMonth) - 1]} ${selectedYear}`}</p></div><span className="party-count">{filteredTransactions.length} transaksi</span></div>
              <div className="table-scroll"><table>
                <thead><tr><th>Tanggal</th><th>Referensi / Keterangan</th><th>Kode</th><th>Nama Akun</th><th>Debet</th><th>Kredit</th></tr></thead>
                <tbody>{[...filteredTransactions].sort((a, b) => b.date.localeCompare(a.date)).flatMap((tx) => journalFor(tx).map((line, index) => (
                  <tr key={`${tx.id}-${index}`}>
                    <td>{index === 0 ? shortDate(tx.date) : ''}</td>
                    <td>{index === 0 ? tx.note || tx.category : <span className="muted">↳ {tx.category}</span>}</td>
                    <td>{line.account}</td><td>{ACCOUNT_NAMES[line.account] || 'Akun lainnya'}</td>
                    <td className="amount">{line.debit ? money(line.debit) : '-'}</td><td className="amount">{line.credit ? money(line.credit) : '-'}</td>
                  </tr>
                )))}
                {!filteredTransactions.length && <tr><td colSpan="6" className="empty-state">Belum ada transaksi pada periode ini.</td></tr>}</tbody>
              </table></div>
            </section>
            <div className="card info-panel" style={{ marginTop: 14 }}><h3>Bagan akun inti</h3><p>1000 Aset (1110 Kas dan Bank) · 2000 Liabilitas (2130 Utang Wakaf Temporer) · 3000 Aset neto/dana (3110 Tanpa Pembatasan, 3210 Dengan Pembatasan, 3310 Wakaf Permanen) · 4000 Penerimaan · 5000 Beban.</p></div>
          </>
        )}

        {activeTab === 'Pihak Ketiga' && (
          <>
            <div className="page-heading"><div><h1>Data Pihak Ketiga</h1><p>Master donatur, muzakki, wakif, vendor, mustahik, dan pengurus.</p></div></div>
            <div className="party-layout">
              <section className="card table-card">
                <div className="table-toolbar">
                  <div><h3>Direktori Pihak Ketiga</h3><p>Total transaksi dihitung dari periode yang dipilih.</p></div>
                  <select className="control-select" value={partyFilter} onChange={(event) => setPartyFilter(event.target.value)}>
                    {inputOptions(['Semua', 'Donatur / Muzakki', 'Wakif', 'Vendor / Toko', 'Mustahik', 'Pengurus'])}
                  </select>
                </div>
                <div className="table-scroll"><table>
                  <thead><tr><th>Nama</th><th>Kategori</th><th>Jumlah Transaksi</th><th>Total Nilai</th></tr></thead>
                  <tbody>{data.parties.filter((party) => partyFilter === 'Semua' || party.type === partyFilter).map((party) => {
                    const related = filteredTransactions.filter((tx) => tx.party === party.name)
                    return <tr key={party.id}><td className="amount">{party.name}</td><td>{party.type}</td><td>{related.length}</td><td className="amount">{money(related.reduce((sum, tx) => sum + tx.amount, 0))}</td></tr>
                  })}</tbody>
                </table></div>
              </section>
              <form className="card party-form" onSubmit={addParty}>
                <h3>Tambah Pihak Ketiga</h3>
                <Field label="Nama lengkap / badan usaha"><input required value={newParty.name} onChange={(event) => setNewParty({ ...newParty, name: event.target.value })} placeholder="Nama pihak ketiga" /></Field>
                <Field label="Kategori"><select value={newParty.type} onChange={(event) => setNewParty({ ...newParty, type: event.target.value })}>{inputOptions(['Donatur / Muzakki', 'Wakif', 'Vendor / Toko', 'Mustahik', 'Pengurus'])}</select></Field>
                <button className="button primary" type="submit" style={{ width: '100%' }}><PlusCircle size={14} /> Tambah Data</button>
                <div className="account-note">Pihak ketiga baru dapat dipilih pada form penerimaan, pembelian, penggajian, dan penyaluran.</div>
              </form>
            </div>
          </>
        )}

        {activeTab === 'Laporan Keuangan' && (
          <>
            <div className="report-toolbar">
              <div className="page-heading" style={{ margin: 0 }}><div><h1>Laporan Keuangan</h1><p>Laporan berbasis transaksi · {data.mosqueName}</p></div></div>
              <div className="report-tools"><button className="button secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button><button className="button primary" onClick={() => window.print()}><Printer size={14} /> Cetak PDF</button></div>
            </div>
            <div className="card report-card" style={{ marginBottom: 15, padding: '13px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div><button className="editable-name" onClick={() => { setMosqueDraft(data.mosqueName); setEditingMosque(true) }} style={{ fontSize: 13, fontWeight: 800, color: '#1E293B' }}>{data.mosqueName || 'MASJID AL-IKHLAS (Klik untuk ubah)'}</button><div className="muted" style={{ fontSize: 9, marginTop: 3 }}>Laporan keuangan periode {selectedMonth === 'all' ? `tahun ${selectedYear}` : `${MONTHS[Number(selectedMonth) - 1]} ${selectedYear}`}</div></div>
                <span className="closed-pill"><Lock size={11} /> ISAK 35 · PSAK 109 · PSAK 112</span>
              </div>
            </div>
            <div className="report-grid">
              <section className="card report-card">
                <h3>Neraca / Posisi Keuangan</h3><p>ISAK 35 · Ringkasan posisi dana dan kewajiban dari transaksi tercatat</p>
                <div className="report-title">ASET</div>
                <div className="report-row"><span>Kas dan setara kas</span><strong>{money(cashBalance)}</strong></div>
                <div className="report-row total"><span>Total Aset</span><strong>{money(cashBalance)}</strong></div>
                <div className="report-title">LIABILITAS</div>
                <div className="report-row"><span>Utang wakaf temporer</span><strong>{money(temporaryWaqfBalance)}</strong></div>
                <div className="report-row total"><span>Total Liabilitas</span><strong>{money(temporaryWaqfBalance)}</strong></div>
                <div className="report-title">ASET NETO / DANA</div>
                <div className="report-row"><span>Tanpa pembatasan</span><strong>{money(fundValue('unrestricted'))}</strong></div>
                <div className="report-row"><span>Dengan pembatasan (termasuk zakat)</span><strong>{money(restrictedBalance)}</strong></div>
                <div className="report-row"><span>Wakaf permanen</span><strong>{money(permanentWaqfBalance)}</strong></div>
                <div className="report-row total"><span>Total Liabilitas & Aset Neto</span><strong>{money(temporaryWaqfBalance + fundValue('unrestricted') + restrictedBalance + permanentWaqfBalance)}</strong></div>
              </section>
              <section className="card report-card">
                <h3>Laporan Aktivitas</h3><p>ISAK 35 · Kolom tanpa dan dengan pembatasan</p>
                <div className="report-row"><span></span><strong>Tanpa pembatasan</strong><strong>Dengan pembatasan</strong></div>
                <div className="report-row"><span>Penerimaan aktivitas</span><strong>{money(filteredTransactions.filter((tx) => CATEGORY_INFO[tx.category]?.fund === 'unrestricted').reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amount : 0), 0))}</strong><strong>{money(filteredTransactions.filter((tx) => ['restricted', 'zakat'].includes(CATEGORY_INFO[tx.category]?.fund)).reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amount : 0), 0))}</strong></div>
                <div className="report-row"><span>Beban / penyaluran</span><strong>{money(filteredTransactions.filter((tx) => CATEGORY_INFO[tx.category]?.fund === 'unrestricted' && tx.type !== 'income').reduce((sum, tx) => sum + tx.amount, 0))}</strong><strong>{money(filteredTransactions.filter((tx) => ['restricted', 'zakat'].includes(CATEGORY_INFO[tx.category]?.fund) && tx.type !== 'income').reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
                <div className="report-row total"><span>Perubahan neto dana</span><strong>{money(fundValue('unrestricted'))}</strong><strong>{money(fundValue('restricted') + fundValue('zakat'))}</strong></div>
              </section>
              <section className="card report-card">
                <h3>Laporan Perubahan Dana ZIS</h3><p>PSAK 109 · Saldo akumulatif berdasarkan transaksi tercatat</p>
                <div className="report-row"><span>Penerimaan zakat</span><strong>{money(data.transactions.filter((tx) => ['Zakat Fitrah', 'Zakat Mal'].includes(tx.category)).reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
                <div className="report-row"><span>Penyaluran zakat / ZIS</span><strong>{money(data.transactions.filter((tx) => tx.category === 'Penyaluran ZIS').reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
                <div className="report-row total"><span>Saldo dana zakat</span><strong>{money(fundValue('zakat'))}</strong></div>
                <div className="report-title">Dana infak / sedekah</div>
                <div className="report-row"><span>Saldo terikat</span><strong>{money(fundValue('restricted'))}</strong></div>
                <div className="report-row"><span>Saldo tidak terikat</span><strong>{money(fundValue('unrestricted'))}</strong></div>
              </section>
              <section className="card report-card">
                <h3>Laporan Perubahan Dana Wakaf</h3><p>PSAK 112 · Pemisahan wakaf permanen dan temporer</p>
                <div className="report-row"><span>Penerimaan wakaf permanen</span><strong>{money(data.transactions.filter((tx) => tx.category === 'Wakaf Permanen').reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
                <div className="report-row total"><span>Saldo dana wakaf permanen</span><strong>{money(permanentWaqfBalance)}</strong></div>
                <div className="report-row"><span>Penerimaan wakaf temporer</span><strong>{money(data.transactions.filter((tx) => tx.category === 'Wakaf Temporer').reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
                <div className="report-row total"><span>Liabilitas wakaf temporer</span><strong>{money(temporaryWaqfBalance)}</strong></div>
                {data.transactions.filter((tx) => tx.category === 'Wakaf Temporer').map((tx) => <div className="report-row" key={`due-${tx.id}`}><span>Jatuh tempo · {tx.party}</span><strong>{shortDate(tx.dueDate)}</strong></div>)}
              </section>
            </div>
            <section className="card closing-panel">
              <div><h3>Tutup Buku Bulanan</h3><p>Periode yang ditutup akan dikunci dari pencatatan transaksi baru.</p></div>
              <div className="close-controls">
                <input className="control-select" aria-label="Pilih bulan untuk tutup buku" type="month" value={closeMonth} onChange={(event) => setCloseMonth(event.target.value)} />
                <button className="button primary" onClick={closeBooks}><Lock size={13} /> Tutup Buku</button>
              </div>
            </section>
            {data.closedMonths.length > 0 && <div className="card info-panel" style={{ marginTop: 12 }}><h3>Periode sudah ditutup</h3><p>{data.closedMonths.join(' · ')}</p></div>}
          </>
        )}
      </main>
    </div>
  )
}
