import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Calculator,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  PlusCircle,
  Printer,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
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
import {
  ACCOUNT_NAMES,
  CATEGORY_INFO,
  CHART_COLORS,
  MONTHS,
  PALETTE,
  PARTY_SEED,
  TRANSACTION_STATUSES,
} from './constants/accountingConfig'
import {
  calculateDueDate,
  exportFormattedExcel,
  generateReceiptNumber,
  getWakafReminderStatus,
  money,
} from './utils/formatters'
import DatabaseLedger from './components/DatabaseLedger'
import ReceiptModal from './components/ReceiptModal'

const STORAGE_KEY = 'sia-masjid-data-v4'
const TREASURER_PIN = '123456'
const CURRENT_YEAR = new Date().getFullYear()
const PREV_YEAR = CURRENT_YEAR - 1
const TODAY = new Date().toISOString().slice(0, 10)

function makeDemoData() {
  const futureSoon = new Date()
  futureSoon.setDate(futureSoon.getDate() + 24)
  const dueSoonStr = futureSoon.toISOString().slice(0, 10)

  const seedRows = [
    [`${PREV_YEAR}-03-15`, 'income', 'Zakat Fitrah / Wajib', 'Keluarga Hidayat', 6500000, 'Dana Zakat', '', null, 'SELESAI', 'Zakat fitrah Ramadhan tahun lalu', null, []],
    [`${PREV_YEAR}-06-17`, 'income', 'Kotak Amal Idul Fitri / Adha / PHBI', 'Jamaah Jumat', 8200000, 'Tanpa Pembatasan', '', null, 'SELESAI', 'Kotak amal Shalat Idul Adha', null, []],
    [`${PREV_YEAR}-08-20`, 'income', 'Wakaf Permanen', 'Bapak Ahmad Fauzi', 20000000, 'Wakaf Permanen', '', null, 'SELESAI', 'Wakaf perluasan tempat wudu', null, []],
    [`${PREV_YEAR}-10-05`, 'expense', 'Penyaluran ZIS', 'Ibu Siti Aminah', 4000000, 'Dana Zakat', '', null, 'SELESAI', 'Penyaluran zakat mustahik fakir', null, []],

    [`${CURRENT_YEAR}-01-12`, 'income', 'Zakat Fitrah / Wajib', 'Keluarga Hidayat', 8500000, 'Dana Zakat', '', null, 'SELESAI', 'Zakat fitrah keluarga', null, []],
    [`${CURRENT_YEAR}-02-16`, 'income', 'Kotak Amal Jumat', 'Jamaah Jumat', 6200000, 'Tanpa Pembatasan', '', null, 'SELESAI', 'Hasil kotak amal Jumat pekan ke-2', null, []],
    [`${CURRENT_YEAR}-03-09`, 'income', 'Wakaf Permanen', 'Bapak Ahmad Fauzi', 15000000, 'Wakaf Permanen', '', null, 'SELESAI', 'Wakaf tunai pengembangan lahan', null, []],
    [`${CURRENT_YEAR}-04-14`, 'expense', 'Pembelian Operasional', 'Toko Berkah Jaya', 2400000, 'Tanpa Pembatasan', '', null, 'LAGI_DI_JALAN', 'Pengadaan karpet saf depan', null, []],
    [`${CURRENT_YEAR}-05-07`, 'income', 'Zakat Mal', 'Hamba Allah', 12000000, 'Dana Zakat', '', null, 'SELESAI', 'Zakat penghasilan & simpanan', null, []],
    [`${CURRENT_YEAR}-05-20`, 'income', 'Kurban Kambing (Individu)', 'Bapak Ahmad Fauzi', 3500000, 'Amanah Kurban', '', null, 'SELESAI', 'Kurban 1 ekor kambing (Individu)', 'Kambing Mandiri #1', ['Bapak Ahmad Fauzi']],
    [`${CURRENT_YEAR}-05-22`, 'income', 'Kurban Sapi Patungan (1/7 Bagian)', 'Keluarga Hidayat', 3200000, 'Amanah Kurban', '', null, 'SELESAI', 'Patungan 1/7 Sapi Limosin', 'Grup Sapi #1', ['Bapak Hidayat']],
    [`${CURRENT_YEAR}-05-23`, 'income', 'Kurban Sapi Patungan (1/7 Bagian)', 'Bapak Hasan Basri', 3200000, 'Amanah Kurban', '', null, 'SELESAI', 'Patungan 1/7 Sapi Limosin', 'Grup Sapi #1', ['Bapak Hasan Basri']],
    [`${CURRENT_YEAR}-06-25`, 'expense', 'Kafalah Marbot & Pengurus', 'Marbot Masjid', 3000000, 'Tanpa Pembatasan', '', null, 'SELESAI', 'Kafalah bulanan pengurus', null, []],
    [`${CURRENT_YEAR}-08-11`, 'expense', 'Penyaluran ZIS', 'Ibu Siti Aminah', 2500000, 'Dana Zakat', '', null, 'SELESAI', 'Santunan mustahik asnaf fakir', null, []],
    [`${CURRENT_YEAR}-10-08`, 'income', 'Wakaf Temporer', 'Bapak Ahmad Fauzi', 10000000, 'Wakaf Temporer', dueSoonStr, 2, 'SEDANG_BERLANGSUNG', 'Wakaf temporer modal usaha umat 2 tahun', null, []],
  ]

  const rows = seedRows
    .map(
      (
        [date, type, category, party, amount, restriction, dueDate, wakafDuration, status, note, qurbanGroup, qurbanMembers],
        idx
      ) => {
        const catInfo = CATEGORY_INFO[category] || {}
        return {
          id: `TRX-${idx + 1}`,
          receiptNo: generateReceiptNumber(date, idx + 1),
          date,
          type,
          category,
          party,
          amount,
          restriction,
          dueDate,
          wakafDuration,
          wakafResolution: 'ACTIVE',
          status,
          note,
          qurbanGroup,
          qurbanMembers,
          debitAccount: catInfo.debitAccount || '1110',
          creditAccount: catInfo.creditAccount || '4210',
        }
      }
    )
    .reverse()

  return {
    mosqueName: 'MASJID AL-IKHLAS',
    treasurerPin: TREASURER_PIN,
    transactions: rows,
    parties: PARTY_SEED,
    closedMonths: [],
  }
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      // ignore
    }
    return makeDemoData()
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore
    }
  }, [data])

  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedYear, setSelectedYear] = useState('ALL')
  const [selectedMonth, setSelectedMonth] = useState('ALL')
  const [maskDonors, setMaskDonors] = useState(false)

  const [userRole, setUserRole] = useState('BENDAHARA')
  const [showPinModal, setShowPinModal] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const isTreasurer = userRole === 'BENDAHARA'

  const [selectedReceiptTrx, setSelectedReceiptTrx] = useState(null)
  const [resolvingWakafTrx, setResolvingWakafTrx] = useState(null)
  const [extendYears, setExtendYears] = useState(1)
  const [correctingTrx, setCorrectingTrx] = useState(null)
  const [correctionForm, setCorrectionForm] = useState({
    amount: '',
    category: '',
    note: '',
    debitAccount: '',
    creditAccount: '',
  })

  const [recordTab, setRecordTab] = useState('PENERIMAAN')
  const [customPartyMode, setCustomPartyMode] = useState(false)
  const [form, setForm] = useState({
    date: TODAY,
    category: 'Infak Bebas',
    party: 'Hamba Allah',
    partyType: 'Donatur / Muzakki',
    partyContact: '',
    amount: '',
    restriction: 'Tanpa Pembatasan',
    wakafDuration: 2,
    dueDate: calculateDueDate(TODAY, 2),
    status: 'SELESAI',
    note: '',
    qurbanGroup: 'Grup Sapi #1',
    qurbanMembersText: '',
    debitAccount: CATEGORY_INFO['Infak Bebas'].debitAccount,
    creditAccount: CATEGORY_INFO['Infak Bebas'].creditAccount,
  })

  const [zakatAssets, setZakatAssets] = useState('')
  const calculatedZakat = Math.round((Number(zakatAssets) || 0) * 0.025)
  const [newParty, setNewParty] = useState({ name: '', type: 'Mustahik', contact: '' })

  const isQurbanCategory = form.category.startsWith('Kurban ')

  const handleCategoryChange = (newCat) => {
    const info = CATEGORY_INFO[newCat] || {}
    const nextDueDate =
      newCat === 'Wakaf Temporer' ? calculateDueDate(form.date, form.wakafDuration || 1) : ''
    setForm((prev) => ({
      ...prev,
      category: newCat,
      debitAccount: info.debitAccount || '1110',
      creditAccount: info.creditAccount || '4210',
      dueDate: nextDueDate,
      qurbanGroup:
        newCat === 'Kurban Kambing (Individu)'
          ? 'Kambing Mandiri'
          : newCat.includes('Sapi')
          ? 'Grup Sapi #1'
          : '',
      status: info.kind === 'expense' ? 'MENUNGGU_APPROVAL' : 'SELESAI',
    }))
  }

  const handleWakafDateOrDurationChange = (newDate, newDuration) => {
    setForm((prev) => ({
      ...prev,
      date: newDate,
      wakafDuration: newDuration,
      dueDate:
        prev.category === 'Wakaf Temporer' ? calculateDueDate(newDate, newDuration) : prev.dueDate,
    }))
  }

  const availableCategories = useMemo(() => {
    const all = Object.keys(CATEGORY_INFO)
    if (recordTab === 'PENERIMAAN') {
      return all.filter((k) => CATEGORY_INFO[k].kind === 'income' && !k.startsWith('Kurban '))
    }
    if (recordTab === 'KURBAN') {
      return [
        'Kurban Kambing (Individu)',
        'Kurban Sapi Patungan (1/7 Bagian)',
        'Kurban Sapi Utuh (Rombongan 7 Orang)',
        'Pembelian Hewan & Operasional Kurban',
      ]
    }
    if (recordTab === 'PEMBELIAN') return ['Pembelian Operasional']
    if (recordTab === 'PENGGAJIAN') return ['Kafalah Marbot & Pengurus']
    return ['Penyaluran ZIS', 'Santunan']
  }, [recordTab])

  const handleSwitchRecordTab = (tab) => {
    setRecordTab(tab)
    const defaultCat =
      tab === 'PENERIMAAN'
        ? 'Infak Bebas'
        : tab === 'KURBAN'
        ? 'Kurban Sapi Patungan (1/7 Bagian)'
        : tab === 'PEMBELIAN'
        ? 'Pembelian Operasional'
        : tab === 'PENGGAJIAN'
        ? 'Kafalah Marbot & Pengurus'
        : 'Penyaluran ZIS'
    handleCategoryChange(defaultCat)
  }

  const availableYears = useMemo(() => {
    const yrs = new Set(data.transactions.map((t) => t.date.slice(0, 4)))
    yrs.add(String(CURRENT_YEAR))
    yrs.add(String(PREV_YEAR))
    return Array.from(yrs).sort((a, b) => b.localeCompare(a))
  }, [data.transactions])

  const filteredTransactions = useMemo(() => {
    return data.transactions.filter((t) => {
      const matchYear = selectedYear === 'ALL' || t.date.slice(0, 4) === selectedYear
      const matchMonth =
        selectedMonth === 'ALL' || Number(t.date.slice(5, 7)) === Number(selectedMonth)
      return matchYear && matchMonth
    })
  }, [data.transactions, selectedYear, selectedMonth])

  const balances = useMemo(() => {
    const sums = {
      zakat: 0,
      unrestricted: 0,
      restricted: 0,
      waqfPermanent: 0,
      waqfTemporary: 0,
      qurban: 0,
      totalExpense: 0,
    }
    filteredTransactions.forEach((t) => {
      const info = CATEGORY_INFO[t.category] || {}
      const amt = Number(t.amount) || 0
      if (info.kind === 'income') {
        if (info.fund === 'zakat') sums.zakat += amt
        else if (info.fund === 'restricted') sums.restricted += amt
        else if (info.fund === 'waqfPermanent') sums.waqfPermanent += amt
        else if (info.fund === 'qurban') sums.qurban += amt
        else if (info.fund === 'waqfTemporary' && t.wakafResolution !== 'RETURNED') {
          sums.waqfTemporary += amt
        } else sums.unrestricted += amt
      } else {
        sums.totalExpense += amt
        if (info.fund === 'zakat') sums.zakat -= amt
        else if (info.fund === 'restricted') sums.restricted -= amt
        else if (info.fund === 'qurban') sums.qurban -= amt
        else sums.unrestricted -= amt
      }
    })
    const totalCash =
      sums.zakat +
      sums.unrestricted +
      sums.restricted +
      sums.waqfPermanent +
      sums.waqfTemporary +
      sums.qurban
    return { ...sums, totalCash }
  }, [filteredTransactions])

  const qurbanSummary = useMemo(() => {
    const qurbanTrx = data.transactions.filter((t) => t.category.startsWith('Kurban '))
    const groups = {}
    qurbanTrx.forEach((t) => {
      const gName = t.qurbanGroup || 'Kambing Mandiri'
      if (!groups[gName]) {
        groups[gName] = {
          groupName: gName,
          isCow: t.category.includes('Sapi'),
          members: [],
          totalAmount: 0,
          records: [],
        }
      }
      const names =
        t.qurbanMembers && t.qurbanMembers.length > 0 ? t.qurbanMembers : [t.party]
      groups[gName].members.push(...names)
      groups[gName].totalAmount += Number(t.amount) || 0
      groups[gName].records.push(t)
    })
    return Object.values(groups)
  }, [data.transactions])

  const activeWakafAlerts = useMemo(() => {
    return data.transactions
      .filter(
        (t) =>
          t.category === 'Wakaf Temporer' &&
          t.dueDate &&
          t.wakafResolution !== 'RESOLVED' &&
          t.wakafResolution !== 'RETURNED'
      )
      .map((t) => ({ trx: t, reminder: getWakafReminderStatus(t.dueDate) }))
      .filter((item) => item.reminder?.isAlert)
  }, [data.transactions])

  const monthlyChartData = useMemo(() => {
    const targetYear = selectedYear === 'ALL' ? String(CURRENT_YEAR) : selectedYear
    return MONTHS.map((name, idx) => {
      const m = idx + 1
      let masuk = 0
      let keluar = 0
      data.transactions.forEach((t) => {
        if (t.date.slice(0, 4) === targetYear && Number(t.date.slice(5, 7)) === m) {
          const info = CATEGORY_INFO[t.category] || {}
          if (info.kind === 'income') masuk += Number(t.amount) || 0
          else keluar += Number(t.amount) || 0
        }
      })
      return { name: name.slice(0, 3), Penerimaan: masuk, Pengeluaran: keluar }
    })
  }, [data.transactions, selectedYear])

  const fundPieData = useMemo(
    () =>
      [
        { name: 'Infak Bebas', value: Math.max(0, balances.unrestricted) },
        { name: 'Dana Zakat', value: Math.max(0, balances.zakat) },
        { name: 'Dana Kurban', value: Math.max(0, balances.qurban) },
        { name: 'Wakaf Permanen', value: Math.max(0, balances.waqfPermanent) },
        { name: 'Wakaf Temporer', value: Math.max(0, balances.waqfTemporary) },
      ].filter((d) => d.value > 0),
    [balances]
  )

  const handleSaveTransaction = (e) => {
    e.preventDefault()
    if (!isTreasurer) return alert('Hanya Bendahara yang dapat menambah transaksi.')
    const amt = Number(form.amount)
    if (!amt || amt <= 0) return alert('Masukkan nominal transaksi yang valid.')

    const info = CATEGORY_INFO[form.category] || {}
    const nextIdx = data.transactions.length + 1
    const finalPartyName = form.party.trim() || 'Hamba Allah'

    let parsedMembers = []
    if (isQurbanCategory) {
      parsedMembers = form.qurbanMembersText
        ? form.qurbanMembersText.split(',').map((s) => s.trim()).filter(Boolean)
        : [finalPartyName]
    }

    const newTrx = {
      id: `TRX-${Date.now()}`,
      receiptNo: generateReceiptNumber(form.date, nextIdx),
      date: form.date,
      type: info.kind || 'income',
      category: form.category,
      party: finalPartyName,
      partyContact: form.partyContact,
      amount: amt,
      restriction: form.restriction,
      wakafDuration: form.category === 'Wakaf Temporer' ? Number(form.wakafDuration) : null,
      dueDate: form.category === 'Wakaf Temporer' ? form.dueDate : '',
      wakafResolution: form.category === 'Wakaf Temporer' ? 'ACTIVE' : null,
      qurbanGroup: isQurbanCategory ? form.qurbanGroup || 'Kambing Mandiri' : null,
      qurbanMembers: parsedMembers,
      status: form.status,
      note: form.note,
      debitAccount: form.debitAccount,
      creditAccount: form.creditAccount,
    }

    const partyExists = data.parties.some((p) => p.name.toLowerCase() === finalPartyName.toLowerCase())
    const updatedParties = partyExists
      ? data.parties
      : [
          ...data.parties,
          {
            id: `p-${Date.now()}`,
            name: finalPartyName,
            type: isQurbanCategory ? 'Mudhahi (Peserta Kurban)' : form.partyType || 'Donatur / Muzakki',
            contact: form.partyContact || '-',
          },
        ]

    setData((prev) => ({
      ...prev,
      parties: updatedParties,
      transactions: [newTrx, ...prev.transactions],
    }))

    setForm((prev) => ({ ...prev, amount: '', note: '', qurbanMembersText: '' }))
    setSelectedReceiptTrx(newTrx)
  }

  const handleOpenCorrection = (trx) => {
    if (!isTreasurer) return
    setCorrectingTrx(trx)
    setCorrectionForm({
      amount: trx.amount,
      category: trx.category,
      note: `Koreksi atas ${trx.receiptNo || trx.id}: `,
      debitAccount: trx.debitAccount || CATEGORY_INFO[trx.category]?.debitAccount || '1110',
      creditAccount: trx.creditAccount || CATEGORY_INFO[trx.category]?.creditAccount || '4210',
    })
  }

  const handleSubmitCorrection = (e) => {
    e.preventDefault()
    if (!correctingTrx || !isTreasurer) return
    const newAmt = Number(correctionForm.amount)
    const diff = newAmt - Number(correctingTrx.amount)
    const info = CATEGORY_INFO[correctionForm.category] || {}

    const correctionRecord = {
      id: `KOR-${Date.now()}`,
      receiptNo: generateReceiptNumber(TODAY, data.transactions.length + 1),
      date: TODAY,
      type: info.kind || correctingTrx.type,
      category: correctionForm.category,
      party: correctingTrx.party,
      partyContact: correctingTrx.partyContact,
      amount: diff,
      restriction: correctingTrx.restriction,
      status: 'SELESAI',
      note: `${correctionForm.note} (Awal ${money(correctingTrx.amount)} -> ${money(newAmt)})`,
      debitAccount: correctionForm.debitAccount,
      creditAccount: correctionForm.creditAccount,
      isCorrection: true,
      correctedFromId: correctingTrx.receiptNo || correctingTrx.id,
    }

    setData((prev) => ({
      ...prev,
      transactions: [correctionRecord, ...prev.transactions],
    }))
    setCorrectingTrx(null)
  }

  const handleWakafDecision = (decision) => {
    if (!resolvingWakafTrx || !isTreasurer) return
    const trx = resolvingWakafTrx

    if (decision === 'EXTEND') {
      const newDue = calculateDueDate(trx.dueDate || TODAY, extendYears)
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.map((item) =>
          item.id === trx.id
            ? {
                ...item,
                wakafDuration: Number(item.wakafDuration || 1) + Number(extendYears),
                dueDate: newDue,
                note: `${item.note} | Diperpanjang ${extendYears} thn s/d ${newDue}`,
              }
            : item
        ),
      }))
    } else if (decision === 'CONVERT_PERMANENT') {
      const convertTrx = {
        id: `WKF-PERM-${Date.now()}`,
        receiptNo: generateReceiptNumber(TODAY, data.transactions.length + 1),
        date: TODAY,
        type: 'income',
        category: 'Wakaf Permanen',
        party: trx.party,
        amount: trx.amount,
        restriction: 'Wakaf Permanen',
        status: 'SELESAI',
        note: `Konversi Wakaf Temporer (${trx.receiptNo || trx.id}) menjadi Wakaf Permanen`,
        debitAccount: '2130',
        creditAccount: '4310',
      }
      setData((prev) => ({
        ...prev,
        transactions: [
          convertTrx,
          ...prev.transactions.map((item) =>
            item.id === trx.id ? { ...item, wakafResolution: 'RESOLVED', status: 'SELESAI' } : item
          ),
        ],
      }))
    } else if (decision === 'RETURN') {
      const returnTrx = {
        id: `WKF-RET-${Date.now()}`,
        receiptNo: generateReceiptNumber(TODAY, data.transactions.length + 1),
        date: TODAY,
        type: 'expense',
        category: 'Wakaf Temporer',
        party: trx.party,
        amount: trx.amount,
        restriction: 'Pengembalian Wakaf Temporer',
        status: 'SELESAI',
        note: `Pengembalian pokok Wakaf Temporer (${trx.receiptNo || trx.id}) kepada Wakif`,
        debitAccount: '2130',
        creditAccount: '1140',
      }
      setData((prev) => ({
        ...prev,
        transactions: [
          returnTrx,
          ...prev.transactions.map((item) =>
            item.id === trx.id ? { ...item, wakafResolution: 'RETURNED', status: 'SELESAI' } : item
          ),
        ],
      }))
    }
    setResolvingWakafTrx(null)
  }

  const handleUpdateStatus = (trxId, newStatus) => {
    if (!isTreasurer) return
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === trxId ? { ...t, status: newStatus } : t)),
    }))
  }

  const handleRoleSwitch = (targetRole) => {
    if (targetRole === 'TAKMIR') setUserRole('TAKMIR')
    else {
      setPinInput('')
      setPinError('')
      setShowPinModal(true)
    }
  }

  const verifyTreasurerPin = (e) => {
    e.preventDefault()
    if (pinInput === (data.treasurerPin || TREASURER_PIN)) {
      setUserRole('BENDAHARA')
      setShowPinModal(false)
    } else {
      setPinError('PIN Bendahara salah. Gunakan PIN default: 123456')
    }
  }

  const currentRecommendation = CATEGORY_INFO[form.category] || {}

  return (
    <div className="min-h-screen w-full bg-[#F8F5F0] text-[#122238] flex flex-col lg:flex-row font-sans">
      <aside className="no-print w-full lg:w-64 bg-[#EAE0D2] p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-[#7B93B2]/30">
            <div className="h-10 w-10 rounded-xl bg-[#122238] text-[#B68F4C] flex items-center justify-center shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight text-[#122238]">
                {data.mosqueName}
              </h1>
              <p className="text-[11px] font-medium text-[#375273]">
                ISAK 35 • PSAK 109 & 112
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white/85 p-3 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#375273]">
              <span>PERAN PENGGUNA</span>
              {isTreasurer ? (
                <span className="text-[#2A9D8F] flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> Edit Aktif
                </span>
              ) : (
                <span className="text-[#B68F4C] flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Hanya Lihat
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleRoleSwitch('BENDAHARA')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                  isTreasurer ? 'bg-[#122238] text-white' : 'bg-[#F8F5F0] text-[#375273]'
                }`}
              >
                Bendahara
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('TAKMIR')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                  !isTreasurer ? 'bg-[#375273] text-white' : 'bg-[#F8F5F0] text-[#375273]'
                }`}
              >
                Ketua Takmir
              </button>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard Ringkasan', icon: LayoutDashboard },
              { id: 'database', label: 'Database & Nota (Excel)', icon: FileSpreadsheet },
              { id: 'record', label: 'Form Pencatatan Akun', icon: PlusCircle },
              { id: 'qurban', label: 'Manajemen Kurban (Sapi/Kambing)', icon: HeartHandshake },
              { id: 'journal', label: 'Jurnal Umum & COA', icon: BookOpen },
              { id: 'parties', label: 'Direktori Pihak Ketiga', icon: Users },
              { id: 'reports', label: 'Laporan Keuangan Syariah', icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                    active ? 'bg-[#122238] text-white' : 'text-[#122238] hover:bg-white/60'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#B68F4C]' : 'text-[#375273]'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#7B93B2]/30">
          <button
            type="button"
            onClick={() => setMaskDonors(!maskDonors)}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#122238] hover:bg-[#F8F5F0]"
          >
            {maskDonors ? (
              <Eye className="h-4 w-4 text-[#2A9D8F]" />
            ) : (
              <EyeOff className="h-4 w-4 text-[#375273]" />
            )}
            {maskDonors ? 'Tampilkan Nama Donatur' : 'Sensor "Hamba Allah"'}
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 lg:p-7 overflow-y-auto space-y-6">
        {activeWakafAlerts.length > 0 && (
          <div className="no-print rounded-xl border border-[#B68F4C] bg-[#DFC7C1]/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#122238]">
              <AlertTriangle className="h-4 w-4 text-[#B68F4C] shrink-0" />
              <span>
                <strong>Pengingat Wakaf Temporer:</strong>{' '}
                {activeWakafAlerts[0].trx.party} ({money(activeWakafAlerts[0].trx.amount)}) •{' '}
                <span className="font-bold text-[#375273]">{activeWakafAlerts[0].reminder.badge}</span>{' '}
                (Jatuh tempo {activeWakafAlerts[0].trx.dueDate})
              </span>
            </div>
            {isTreasurer && (
              <button
                type="button"
                onClick={() => {
                  setResolvingWakafTrx(activeWakafAlerts[0].trx)
                  setExtendYears(1)
                }}
                className="rounded-lg bg-[#122238] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#375273]"
              >
                Konfirmasi Wakif
              </button>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#122238]">Dashboard Keuangan Masjid</h2>
                <p className="text-xs text-[#375273]">
                  Posisi dana terpadu: ISAK 35, PSAK 109 (ZIS), PSAK 112 (Wakaf), & Amanah Kurban
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="rounded-xl border border-[#EAE0D2] bg-white px-3.5 py-2 text-xs font-semibold text-[#122238]"
                >
                  <option value="ALL">Semua Tahun ({PREV_YEAR} - {CURRENT_YEAR})</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      Tahun {yr}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="rounded-xl border border-[#EAE0D2] bg-white px-3.5 py-2 text-xs font-semibold text-[#122238]"
                >
                  <option value="ALL">Semua Bulan</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                { label: 'Total Saldo Kas & Bank', value: balances.totalCash, accent: 'border-l-[#122238]', sub: 'Gabungan seluruh rekening amanah' },
                { label: 'Saldo Dana Zakat (PSAK 109)', value: balances.zakat, accent: 'border-l-[#2A9D8F]', sub: 'Terikat 8 Asnaf Mustahik' },
                { label: 'Infak & Kotak Amal Bebas', value: balances.unrestricted, accent: 'border-l-[#375273]', sub: 'Operasional & kemakmuran masjid' },
                { label: 'Dana Amanah Kurban', value: balances.qurban, accent: 'border-l-[#B68F4C]', sub: 'Kambing individu & patungan sapi 1/7' },
                { label: 'Wakaf Permanen (PSAK 112)', value: balances.waqfPermanent, accent: 'border-l-[#7B93B2]', sub: 'Pokok abadi tidak boleh berkurang' },
                { label: 'Liabilitas Wakaf Temporer', value: balances.waqfTemporary, accent: 'border-l-[#DFC7C1]', sub: 'Wakaf berjangka waktu (PSAK 112)' },
              ].map((card) => (
                <div
                  key={card.label}
                  className={`rounded-2xl bg-white p-5 border border-[#EAE0D2] border-l-4 ${card.accent} shadow-2xs`}
                >
                  <p className="text-xs font-semibold text-[#375273]">{card.label}</p>
                  <p className="mt-2 font-serif text-2xl font-bold text-[#122238]">{money(card.value)}</p>
                  <p className="mt-1 text-[11px] text-[#7B93B2]">{card.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl bg-white p-5 border border-[#EAE0D2]">
                <h3 className="text-sm font-bold text-[#122238] mb-4">
                  Arus Penerimaan vs Penyaluran Bulanan ({selectedYear === 'ALL' ? CURRENT_YEAR : selectedYear})
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EAE0D2" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#122238' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#122238' }} />
                      <Tooltip formatter={(val) => money(val)} />
                      <Legend />
                      <Bar dataKey="Penerimaan" fill={PALETTE.navy} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Pengeluaran" fill={PALETTE.gold} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 border border-[#EAE0D2]">
                <h3 className="text-sm font-bold text-[#122238] mb-4">Komposisi Dana Syariah</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={fundPieData} dataKey="value" nameKey="name" outerRadius={80} label>
                        {fundPieData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => money(val)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <DatabaseLedger
              transactions={filteredTransactions.slice(0, 8)}
              isTreasurer={isTreasurer}
              maskDonors={maskDonors}
              onToggleMaskDonors={() => setMaskDonors(!maskDonors)}
              onSelectReceipt={(trx) => setSelectedReceiptTrx(trx)}
              onOpenCorrection={handleOpenCorrection}
              onUpdateStatus={handleUpdateStatus}
              onResolveWakaf={(trx) => setResolvingWakafTrx(trx)}
              onExportExcel={() => exportFormattedExcel(filteredTransactions, data.mosqueName, maskDonors)}
            />
          </div>
        )}

        {activeTab === 'database' && (
          <DatabaseLedger
            transactions={data.transactions}
            isTreasurer={isTreasurer}
            maskDonors={maskDonors}
            onToggleMaskDonors={() => setMaskDonors(!maskDonors)}
            onSelectReceipt={(trx) => setSelectedReceiptTrx(trx)}
            onOpenCorrection={handleOpenCorrection}
            onUpdateStatus={handleUpdateStatus}
            onResolveWakaf={(trx) => setResolvingWakafTrx(trx)}
            onExportExcel={() => exportFormattedExcel(data.transactions, data.mosqueName, maskDonors)}
          />
        )}

        {activeTab === 'record' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-[#EAE0D2]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EAE0D2]">
                <h2 className="text-lg font-bold text-[#122238]">Form Pencatatan Transaksi</h2>
                {!isTreasurer && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#DFC7C1] px-3 py-1 text-xs font-bold text-[#122238]">
                    <Lock className="h-3.5 w-3.5" /> Mode Ketua Takmir (Read-Only)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 my-4">
                {['PENERIMAAN', 'KURBAN', 'PEMBELIAN', 'PENGGAJIAN', 'PENYALURAN'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleSwitchRecordTab(tab)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition ${
                      recordTab === tab
                        ? 'bg-[#122238] text-white'
                        : 'bg-[#F8F5F0] text-[#375273] hover:bg-[#EAE0D2]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSaveTransaction} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#375273] mb-1">Tanggal Transaksi</label>
                    <input
                      type="date"
                      disabled={!isTreasurer}
                      value={form.date}
                      onChange={(e) => handleWakafDateOrDurationChange(e.target.value, form.wakafDuration)}
                      className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#375273] mb-1">
                      Kategori & Jenis Amanah
                    </label>
                    <select
                      disabled={!isTreasurer}
                      value={form.category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs font-semibold"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {isQurbanCategory && (
                  <div className="rounded-xl bg-[#EAE0D2]/50 p-4 border border-[#B68F4C] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#122238]">
                        Pengaturan Hewan & Rombongan Kurban (Maks. 7 Orang/Sapi)
                      </span>
                      <span className="rounded bg-[#122238] px-2 py-0.5 text-[10px] font-bold text-[#B68F4C]">
                        {form.category.includes('Sapi') ? 'Kuota Sapi: 7 Bagian' : 'Kambing: 1 Orang'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#375273] mb-1">
                          Nama Kelompok / Kode Hewan
                        </label>
                        <input
                          type="text"
                          disabled={!isTreasurer}
                          placeholder="Contoh: Grup Sapi #1 atau Kambing #2"
                          value={form.qurbanGroup}
                          onChange={(e) => setForm({ ...form, qurbanGroup: e.target.value })}
                          className="w-full rounded-lg border border-[#B68F4C] bg-white px-3 py-2 text-xs font-bold"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#375273] mb-1">
                          Daftar Nama Peserta / Mudhahi (Pisahkan dengan koma)
                        </label>
                        <input
                          type="text"
                          disabled={!isTreasurer}
                          placeholder={
                            form.category.includes('Rombongan')
                              ? 'Nama 1, Nama 2, Nama 3, ... (maks 7)'
                              : 'Nama peserta kurban (atas nama siapa)'
                          }
                          value={form.qurbanMembersText}
                          onChange={(e) => setForm({ ...form, qurbanMembersText: e.target.value })}
                          className="w-full rounded-lg border border-[#B68F4C] bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {form.category === 'Wakaf Temporer' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#EAE0D2]/50 p-4 border border-[#B68F4C]">
                    <div>
                      <label className="block text-xs font-bold text-[#122238] mb-1">
                        Jangka Waktu / Tenor Wakaf (Tahun)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        disabled={!isTreasurer}
                        value={form.wakafDuration}
                        onChange={(e) => handleWakafDateOrDurationChange(form.date, e.target.value)}
                        className="w-full rounded-xl border border-[#B68F4C] bg-white px-3 py-2 text-xs font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#122238] mb-1">
                        Tanggal Berakhir / Jatuh Tempo
                      </label>
                      <input
                        type="date"
                        disabled={!isTreasurer}
                        value={form.dueDate}
                        onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                        className="w-full rounded-xl border border-[#B68F4C] bg-white px-3 py-2 text-xs font-bold"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#122238]">
                      Pihak Ketiga (Penyetor Kurban / Mustahik / Muzakki / Wakif / Vendor)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!isTreasurer}
                        onClick={() => {
                          setCustomPartyMode(false)
                          setForm({ ...form, party: 'Hamba Allah', partyType: 'Donatur / Muzakki', partyContact: '-' })
                        }}
                        className="rounded-lg bg-[#122238] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#375273]"
                      >
                        Sensor jadi &quot;Hamba Allah&quot;
                      </button>
                      <button
                        type="button"
                        disabled={!isTreasurer}
                        onClick={() => setCustomPartyMode(!customPartyMode)}
                        className="rounded-lg border border-[#375273] px-2.5 py-1 text-[11px] font-semibold text-[#375273] hover:bg-white"
                      >
                        {customPartyMode ? 'Pilih dari Daftar' : '+ Input Nama Baru'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {!customPartyMode ? (
                      <div>
                        <select
                          disabled={!isTreasurer}
                          value={form.party}
                          onChange={(e) => {
                            const selected = data.parties.find((p) => p.name === e.target.value)
                            setForm({
                              ...form,
                              party: e.target.value,
                              partyType: selected?.type || 'Donatur / Muzakki',
                              partyContact: selected?.contact && selected.contact !== '-' ? selected.contact : '',
                            })
                          }}
                          className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="Hamba Allah">Hamba Allah (Anonim / Sensor)</option>
                          <optgroup label="Mustahik (Penerima Zakat / Santunan)">
                            {data.parties
                              .filter((p) => p.type.includes('Mustahik'))
                              .map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name} ({p.type})
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="Muzakki, Donatur & Mudhahi Kurban">
                            {data.parties
                              .filter(
                                (p) =>
                                  p.type.includes('Donatur') ||
                                  p.type.includes('Muzakki') ||
                                  p.type.includes('Mudhahi')
                              )
                              .map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name} ({p.type})
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="Wakif (Pemberi Wakaf)">
                            {data.parties
                              .filter((p) => p.type.includes('Wakif'))
                              .map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name} ({p.type})
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="Vendor / Peternak & Pengurus Masjid">
                            {data.parties
                              .filter((p) => p.type.includes('Vendor') || p.type.includes('Pengurus'))
                              .map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name} ({p.type})
                                </option>
                              ))}
                          </optgroup>
                        </select>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          disabled={!isTreasurer}
                          placeholder="Ketik nama..."
                          value={form.party}
                          onChange={(e) => setForm({ ...form, party: e.target.value })}
                          className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 text-xs font-semibold"
                          required
                        />
                        <select
                          disabled={!isTreasurer}
                          value={form.partyType}
                          onChange={(e) => setForm({ ...form, partyType: e.target.value })}
                          className="w-full rounded-xl border border-[#EAE0D2] bg-white px-2.5 py-2 text-xs font-semibold"
                        >
                          <option value="Mudhahi (Peserta Kurban)">Mudhahi (Kurban)</option>
                          <option value="Mustahik">Mustahik</option>
                          <option value="Donatur / Muzakki">Donatur / Muzakki</option>
                          <option value="Wakif">Wakif</option>
                          <option value="Vendor / Toko">Vendor / Peternak</option>
                          <option value="Pengurus">Pengurus</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <input
                        type="text"
                        disabled={!isTreasurer}
                        placeholder="No. WhatsApp / Email (Untuk Kirim Nota)"
                        value={form.partyContact}
                        onChange={(e) => setForm({ ...form, partyContact: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#375273] mb-1">Nominal (Rp)</label>
                    <input
                      type="number"
                      min="1"
                      disabled={!isTreasurer}
                      placeholder="Masukkan nominal..."
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 font-serif text-sm font-bold text-[#122238]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#375273] mb-1">
                      Tahap / Status Transaksi
                    </label>
                    <select
                      disabled={!isTreasurer}
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs font-semibold"
                    >
                      {TRANSACTION_STATUSES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#F8F5F0] p-3.5 border border-[#EAE0D2]">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#375273] mb-1">
                      Akun Debit (Keputusan Akhir Bendahara)
                    </label>
                    <select
                      disabled={!isTreasurer}
                      value={form.debitAccount}
                      onChange={(e) => setForm({ ...form, debitAccount: e.target.value })}
                      className="w-full rounded-lg border border-[#EAE0D2] bg-white px-2.5 py-2 font-serif text-xs font-semibold"
                    >
                      {Object.entries(ACCOUNT_NAMES).map(([code, name]) => (
                        <option key={code} value={code}>
                          {code} - {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#375273] mb-1">
                      Akun Kredit (Keputusan Akhir Bendahara)
                    </label>
                    <select
                      disabled={!isTreasurer}
                      value={form.creditAccount}
                      onChange={(e) => setForm({ ...form, creditAccount: e.target.value })}
                      className="w-full rounded-lg border border-[#EAE0D2] bg-white px-2.5 py-2 font-serif text-xs font-semibold"
                    >
                      {Object.entries(ACCOUNT_NAMES).map(([code, name]) => (
                        <option key={code} value={code}>
                          {code} - {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#375273] mb-1">Uraian / Keterangan</label>
                  <input
                    type="text"
                    disabled={!isTreasurer}
                    placeholder="Contoh: Patungan kurban sapi bagian ke-3..."
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs"
                  />
                </div>

                {isTreasurer ? (
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#122238] py-3 text-xs font-bold text-white shadow-xs transition hover:bg-[#375273]"
                  >
                    Simpan Transaksi & Terbitkan Nota Bukti
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#EAE0D2] p-3 text-center text-xs font-semibold text-[#122238]">
                    Mode Lihat (Ketua Takmir). Ubah peran ke Bendahara untuk mencatat transaksi.
                  </div>
                )}
              </form>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl bg-[#122238] text-white p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#B68F4C] font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Asisten Panduan Akun Syariah</span>
                </div>
                <p className="text-xs text-[#EAE0D2] leading-relaxed">
                  Untuk kategori <strong>{form.category}</strong>, sistem merekomendasikan pasangan jurnal berikut:
                </p>
                <div className="rounded-xl bg-white/10 p-3 font-serif text-xs space-y-1.5">
                  <div>
                    <span className="text-[#B68F4C] font-bold">DEBIT :</span>{' '}
                    {currentRecommendation.debitAccount} - {ACCOUNT_NAMES[currentRecommendation.debitAccount]}
                  </div>
                  <div className="pl-5">
                    <span className="text-[#2A9D8F] font-bold">KREDIT:</span>{' '}
                    {currentRecommendation.creditAccount} - {ACCOUNT_NAMES[currentRecommendation.creditAccount]}
                  </div>
                </div>
                <p className="text-[11px] text-[#EAE0D2]/90 italic">
                  {currentRecommendation.guidance}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 border border-[#EAE0D2] space-y-3">
                <div className="flex items-center gap-2 text-[#122238] font-bold text-sm">
                  <Calculator className="h-4 w-4 text-[#2A9D8F]" />
                  <span>Kalkulator Zakat Mal (2,5%)</span>
                </div>
                <input
                  type="number"
                  placeholder="Total harta / penghasilan bersih (Rp)"
                  value={zakatAssets}
                  onChange={(e) => setZakatAssets(e.target.value)}
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs"
                />
                <div className="rounded-xl bg-[#EAE0D2]/50 p-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#375273]">Wajib Zakat 2,5%:</span>
                  <span className="font-serif text-sm font-bold text-[#122238]">{money(calculatedZakat)}</span>
                </div>
                {isTreasurer && calculatedZakat > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchRecordTab('PENERIMAAN')
                      handleCategoryChange('Zakat Mal')
                      setForm((prev) => ({ ...prev, amount: calculatedZakat }))
                    }}
                    className="w-full rounded-lg bg-[#2A9D8F] py-2 text-xs font-bold text-white"
                  >
                    Gunakan Nominal Ini ke Form
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'qurban' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#122238]">
                  Manajemen Amanah Kurban (Individu & Patungan Sapi 1/7)
                </h2>
                <p className="text-xs text-[#375273]">
                  Pantau kuota peserta patungan sapi (maksimal 7 orang per ekor sapi) dan hewan kambing mandiri.
                </p>
              </div>
              {isTreasurer && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('record')
                    handleSwitchRecordTab('KURBAN')
                  }}
                  className="rounded-xl bg-[#122238] px-4 py-2 text-xs font-bold text-white hover:bg-[#375273]"
                >
                  + Catat Peserta Kurban Baru
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {qurbanSummary.map((grp) => {
                const quota = grp.isCow ? 7 : 1
                const filled = grp.members.length
                const isFull = filled >= quota
                return (
                  <div
                    key={grp.groupName}
                    className="rounded-2xl bg-white p-5 border border-[#EAE0D2] space-y-3 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#122238]">{grp.groupName}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isFull ? 'bg-[#2A9D8F] text-white' : 'bg-[#B68F4C] text-white'
                        }`}
                      >
                        {grp.isCow
                          ? `Kuota: ${filled} / 7 Orang ${isFull ? '(Penuh)' : `(Kurang ${7 - filled})`}`
                          : 'Kambing Mandiri (1/1)'}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#F8F5F0] p-3 border border-[#EAE0D2]">
                      <p className="text-[11px] font-bold text-[#375273] mb-1.5">
                        Daftar Nama Mudhahi (Atas Nama Kurban):
                      </p>
                      <ol className="list-decimal list-inside text-xs space-y-1 text-[#122238] font-medium">
                        {grp.members.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-[#375273]">Dana Terkumpul:</span>
                      <span className="font-serif font-bold text-sm text-[#122238]">
                        {money(grp.totalAmount)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'journal' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white p-6 border border-[#EAE0D2]">
              <h2 className="text-lg font-bold text-[#122238] mb-1">
                Bagan Akun Standar Syariah (Chart of Accounts)
              </h2>
              <p className="text-xs text-[#375273] mb-4">
                Standar ISAK 35, PSAK 109 (ZIS), PSAK 112 (Wakaf), dan Pengelolaan Amanah Kurban.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {Object.entries(ACCOUNT_NAMES).map(([code, name]) => (
                  <div
                    key={code}
                    className="flex items-center gap-2.5 rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2"
                  >
                    <span className="rounded bg-[#122238] px-2 py-0.5 font-serif font-bold text-white">
                      {code}
                    </span>
                    <span className="font-serif text-[13px] font-semibold text-[#122238]">{name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#EAE0D2] overflow-hidden">
              <div className="bg-[#122238] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif font-bold text-lg tracking-wide">
                  JURNAL UMUM BERPASANGAN (DOUBLE-ENTRY)
                </h3>
                <button
                  type="button"
                  onClick={() => exportFormattedExcel(data.transactions, data.mosqueName, maskDonors)}
                  className="rounded-lg bg-[#B68F4C] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Unduh Jurnal Excel (.XLSX)
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse font-serif text-[14px]">
                  <thead>
                    <tr className="bg-[#375273] text-white font-sans text-xs">
                      <th className="border border-[#7B93B2]/30 p-3 text-center">Tanggal</th>
                      <th className="border border-[#7B93B2]/30 p-3 text-center">No. Bukti</th>
                      <th className="border border-[#7B93B2]/30 p-3 text-center">No. Akun</th>
                      <th className="border border-[#7B93B2]/30 p-3 text-left">Nama Akun & Keterangan</th>
                      <th className="border border-[#7B93B2]/30 p-3 text-right">Debit (Rp)</th>
                      <th className="border border-[#7B93B2]/30 p-3 text-right">Kredit (Rp)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map((t, idx) => {
                      const dAcc = t.debitAccount || CATEGORY_INFO[t.category]?.debitAccount || '1110'
                      const cAcc = t.creditAccount || CATEGORY_INFO[t.category]?.creditAccount || '4210'
                      const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-[#F8F5F0]'
                      return (
                        <React.Fragment key={t.id}>
                          <tr className={`${rowBg} border-t border-[#EAE0D2]`}>
                            <td className="border border-[#EAE0D2] p-3 text-center align-middle" rowSpan={2}>
                              {t.date}
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-center align-middle font-bold text-[#375273]" rowSpan={2}>
                              {t.receiptNo || t.id}
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-center font-bold text-[#122238]">
                              {dAcc}
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-left font-bold text-[#122238]">
                              {ACCOUNT_NAMES[dAcc] || t.category}
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-right font-bold text-[#122238]">
                              {money(t.amount)}
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-right text-[#7B93B2]">-</td>
                          </tr>
                          <tr className={`${rowBg} border-b border-[#EAE0D2]`}>
                            <td className="border border-[#EAE0D2] p-3 text-center font-bold text-[#375273]">
                              {cAcc}
                            </td>
                            <td className="border border-[#EAE0D2] py-3 pr-3 pl-10 text-left text-[#375273]">
                              {ACCOUNT_NAMES[cAcc] || t.category}
                              <div className="font-sans text-[11px] italic text-[#7B93B2]">
                                ({t.party} — {t.note || t.category})
                              </div>
                            </td>
                            <td className="border border-[#EAE0D2] p-3 text-right text-[#7B93B2]">-</td>
                            <td className="border border-[#EAE0D2] p-3 text-right font-bold text-[#122238]">
                              {money(t.amount)}
                            </td>
                          </tr>
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'parties' && (
          <div className="space-y-6">
            {isTreasurer && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!newParty.name) return
                  setData((prev) => ({
                    ...prev,
                    parties: [...prev.parties, { id: `p-${Date.now()}`, ...newParty }],
                  }))
                  setNewParty({ name: '', type: 'Mustahik', contact: '' })
                }}
                className="rounded-2xl bg-white p-5 border border-[#EAE0D2] grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  placeholder="Nama Pihak Ketiga..."
                  value={newParty.name}
                  onChange={(e) => setNewParty({ ...newParty, name: e.target.value })}
                  className="rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs"
                  required
                />
                <select
                  value={newParty.type}
                  onChange={(e) => setNewParty({ ...newParty, type: e.target.value })}
                  className="rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs"
                >
                  <option value="Mustahik">Mustahik</option>
                  <option value="Mudhahi (Peserta Kurban)">Mudhahi (Peserta Kurban)</option>
                  <option value="Donatur / Muzakki">Donatur / Muzakki</option>
                  <option value="Wakif">Wakif</option>
                  <option value="Vendor / Toko">Vendor / Toko</option>
                  <option value="Pengurus">Pengurus</option>
                </select>
                <input
                  type="text"
                  placeholder="No. WA / Email..."
                  value={newParty.contact}
                  onChange={(e) => setNewParty({ ...newParty, contact: e.target.value })}
                  className="rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#122238] text-white text-xs font-bold py-2 px-4 hover:bg-[#375273]"
                >
                  + Tambah Pihak Ketiga
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.parties.map((p) => {
                const count = data.transactions.filter((t) => t.party === p.name).length
                return (
                  <div key={p.id} className="rounded-2xl bg-white p-5 border border-[#EAE0D2] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#EAE0D2] px-2.5 py-0.5 text-[10px] font-bold text-[#122238]">
                        {p.type}
                      </span>
                      <span className="text-[11px] font-bold text-[#2A9D8F]">{count} Transaksi</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#122238]">{p.name}</h4>
                    <p className="text-xs text-[#375273]">Kontak: {p.contact || '-'}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div id="printable-area" className="rounded-2xl bg-white p-6 sm:p-8 border border-[#EAE0D2] font-serif space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#122238] pb-4">
              <div>
                <h2 className="text-2xl font-bold text-[#122238]">{data.mosqueName}</h2>
                <p className="text-sm text-[#375273]">
                  Laporan Posisi Keuangan & Perubahan Dana (ISAK 35 • PSAK 109 • PSAK 112 • Amanah Kurban)
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-2 rounded-xl bg-[#122238] px-4 py-2 font-sans text-xs font-bold text-white"
              >
                <Printer className="h-4 w-4" />
                Cetak Laporan Keuangan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="rounded-xl border border-[#EAE0D2] overflow-hidden">
                <div className="bg-[#375273] text-white px-4 py-2.5 font-bold">
                  1. Laporan Posisi Keuangan (Neraca ISAK 35)
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="flex justify-between font-bold text-[#122238]">
                    <span>ASET LANCAR (Kas & Bank Syariah)</span>
                    <span>{money(balances.totalCash)}</span>
                  </div>
                  <hr className="border-[#EAE0D2]" />
                  <div className="flex justify-between">
                    <span>Liabilitas Wakaf Temporer (PSAK 112)</span>
                    <span className="font-bold">{money(balances.waqfTemporary)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dana Amanah Kurban (Kambing & Sapi)</span>
                    <span className="font-bold">{money(balances.qurban)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Aset Neto Tanpa Pembatasan</span>
                    <span className="font-bold">{money(balances.unrestricted)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Aset Neto Dengan Pembatasan</span>
                    <span className="font-bold">{money(balances.restricted)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saldo Dana Zakat (PSAK 109)</span>
                    <span className="font-bold">{money(balances.zakat)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saldo Dana Wakaf Permanen (PSAK 112)</span>
                    <span className="font-bold">{money(balances.waqfPermanent)}</span>
                  </div>
                  <div className="flex justify-between bg-[#EAE0D2] p-2.5 rounded font-bold text-[#122238]">
                    <span>TOTAL LIABILITAS & ASET NETO</span>
                    <span>{money(balances.totalCash)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#EAE0D2] overflow-hidden">
                <div className="bg-[#122238] text-white px-4 py-2.5 font-bold">
                  2. Ringkasan Dana ZIS, Wakaf & Kurban
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-[#375273] leading-relaxed">
                    Seluruh dana Zakat dipisahkan dari dana operasional masjid. Dana titipan kurban dikelola per kelompok hewan (1 kambing per orang atau patungan 1/7 sapi) hingga pelaksanaan penyembelihan Idul Adha.
                  </p>
                  <div className="rounded-lg bg-[#F8F5F0] p-3.5 border border-[#EAE0D2] space-y-1.5">
                    <div className="flex justify-between">
                      <span>Total Penyaluran & Beban Periode Ini:</span>
                      <span className="font-bold text-red-700">{money(balances.totalExpense)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Surplus / Saldo Bersih Kas Masjid:</span>
                      <span className="font-bold text-[#2A9D8F]">{money(balances.totalCash)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={verifyTreasurerPin}
            className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#EAE0D2] shadow-xl space-y-4"
          >
            <div className="flex items-center gap-2 text-[#122238] font-bold">
              <UserCheck className="h-5 w-5 text-[#B68F4C]" />
              <span>Verifikasi Akses Bendahara</span>
            </div>
            <p className="text-xs text-[#375273]">
              Masukkan PIN Bendahara untuk mengaktifkan hak akses edit dan pencatatan keuangan.
            </p>
            <input
              type="password"
              placeholder="PIN Default: 123456"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F5F0] px-3 py-2 text-sm font-bold text-center tracking-widest"
              autoFocus
            />
            {pinError && <p className="text-xs text-red-600 font-semibold">{pinError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="px-4 py-2 text-xs font-semibold text-[#375273]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#122238] px-4 py-2 text-xs font-bold text-white"
              >
                Masuk
              </button>
            </div>
          </form>
        </div>
      )}

      {correctingTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSubmitCorrection}
            className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EAE0D2] shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2 text-[#122238] font-bold">
              <Edit3 className="h-5 w-5 text-[#B68F4C]" />
              <span>Buat Jurnal Koreksi Terhubung</span>
            </div>
            <div className="rounded-xl bg-[#F8F5F0] p-3 text-xs border border-[#EAE0D2]">
              <p>
                <strong>Transaksi Asal:</strong> {correctingTrx.receiptNo || correctingTrx.id} ({correctingTrx.category})
              </p>
              <p>
                <strong>Nominal Sebelumnya:</strong> {money(correctingTrx.amount)}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#375273] mb-1">
                Nominal Seharusnya yang Benar (Rp)
              </label>
              <input
                type="number"
                value={correctionForm.amount}
                onChange={(e) => setCorrectionForm({ ...correctionForm, amount: e.target.value })}
                className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 font-serif text-sm font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#375273] mb-1">Alasan Koreksi</label>
              <input
                type="text"
                value={correctionForm.note}
                onChange={(e) => setCorrectionForm({ ...correctionForm, note: e.target.value })}
                className="w-full rounded-xl border border-[#EAE0D2] bg-white px-3 py-2 text-xs"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCorrectingTrx(null)}
                className="px-4 py-2 text-xs font-semibold text-[#375273]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#B68F4C] px-4 py-2 text-xs font-bold text-white"
              >
                Simpan Koreksi
              </button>
            </div>
          </form>
        </div>
      )}

      {resolvingWakafTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EAE0D2] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#122238] font-bold">
              <Clock className="h-5 w-5 text-[#B68F4C]" />
              <span>Konfirmasi Keputusan Wakaf Temporer</span>
            </div>
            <p className="text-xs text-[#375273]">
              Wakif: <strong>{resolvingWakafTrx.party}</strong> • Nominal:{' '}
              <strong>{money(resolvingWakafTrx.amount)}</strong> • Jatuh Tempo:{' '}
              <strong>{resolvingWakafTrx.dueDate}</strong>
            </p>
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[#EAE0D2] p-3 bg-[#F8F5F0] flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#122238]">1. Perpanjang Wakaf Temporer</p>
                  <p className="text-[11px] text-[#375273]">Tetap sebagai wakaf berjangka waktu</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={extendYears}
                    onChange={(e) => setExtendYears(e.target.value)}
                    className="w-14 rounded border border-[#EAE0D2] px-2 py-1 text-xs font-bold text-center"
                  />
                  <button
                    type="button"
                    onClick={() => handleWakafDecision('EXTEND')}
                    className="rounded-lg bg-[#375273] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Perpanjang (Thn)
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleWakafDecision('CONVERT_PERMANENT')}
                className="w-full text-left rounded-xl border border-[#2A9D8F] bg-[#2A9D8F]/10 p-3 hover:bg-[#2A9D8F]/20"
              >
                <p className="text-xs font-bold text-[#122238]">2. Ubah Menjadi Wakaf Permanen</p>
                <p className="text-[11px] text-[#375273]">
                  Reklasifikasi Liabilitas Wakaf Temporer (2130) ke Wakaf Permanen (4310).
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleWakafDecision('RETURN')}
                className="w-full text-left rounded-xl border border-[#DFC7C1] bg-[#DFC7C1]/30 p-3 hover:bg-[#DFC7C1]/50"
              >
                <p className="text-xs font-bold text-[#122238]">3. Kembalikan Pokok Wakaf ke Wakif</p>
                <p className="text-[11px] text-[#375273]">
                  Pelunasan Liabilitas Wakaf Temporer (2130) dan pengeluaran Rekening Wakaf (1140).
                </p>
              </button>
            </div>
            <div className="text-right">
              <button
                type="button"
                onClick={() => setResolvingWakafTrx(null)}
                className="px-4 py-1.5 text-xs font-semibold text-[#375273]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptModal
        transaction={selectedReceiptTrx}
        mosqueName={data.mosqueName}
        parties={data.parties}
        onClose={() => setSelectedReceiptTrx(null)}
      />
    </div>
  )
}
