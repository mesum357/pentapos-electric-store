import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

type Row = (string | number)[]

export type CompanyInfo = {
  name: string
  address?: string
  phone?: string
}

let companyInfo: CompanyInfo = {
  name: 'K-Yar Electronics',
  address: '',
  phone: '',
}

/** Update store branding used on invoice PDF headers. */
export function setPdfCompanyInfo(info: CompanyInfo) {
  companyInfo = {
    name: info.name || 'K-Yar Electronics',
    address: info.address || '',
    phone: info.phone || '',
  }
}

function companyAddressLines() {
  const lines = (companyInfo.address || '')
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean)
  return lines.length ? lines : ['Electronics Store']
}

function companyContacts() {
  return companyInfo.phone
    ? [`Phone: ${companyInfo.phone}`]
    : ['Phone: —']
}

function formatNow() {
  const d = new Date()
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  return { date, time }
}

/** Convert a non-negative integer amount to English words (for amount-in-words). */
export function amountInWords(value: number): string {
  const n = Math.round(Math.abs(value))
  if (n === 0) return 'Zero Rupees Only'

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ]
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ]

  const twoDigits = (num: number) => {
    if (num < 20) return ones[num]
    const t = Math.floor(num / 10)
    const o = num % 10
    return `${tens[t]}${o ? ` ${ones[o]}` : ''}`.trim()
  }

  const threeDigits = (num: number) => {
    const h = Math.floor(num / 100)
    const r = num % 100
    if (h && r) return `${ones[h]} Hundred ${twoDigits(r)}`
    if (h) return `${ones[h]} Hundred`
    return twoDigits(r)
  }

  const crore = Math.floor(n / 10000000)
  const lakh = Math.floor((n % 10000000) / 100000)
  const thousand = Math.floor((n % 100000) / 1000)
  const rest = n % 1000

  const parts: string[] = []
  if (crore) parts.push(`${threeDigits(crore)} Crore`)
  if (lakh) parts.push(`${threeDigits(lakh)} Lakh`)
  if (thousand) parts.push(`${threeDigits(thousand)} Thousand`)
  if (rest) parts.push(threeDigits(rest))

  return `${parts.join(' ')} Rupees Only`
}

function drawHeader(doc: jsPDF, pageWidth: number, companyName?: string) {
  const cx = pageWidth / 2
  const heading = (companyName || companyInfo.name).toUpperCase()
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(20, 40, 70)
  doc.text(heading, cx, 18, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(60, 60, 60)
  let y = 24
  for (const line of companyAddressLines()) {
    doc.text(line, cx, y, { align: 'center' })
    y += 4.5
  }

  doc.setFontSize(8)
  doc.setTextColor(80, 80, 80)
  doc.text(companyContacts().join('  ·  '), cx, y + 2, {
    align: 'center',
  })

  doc.setDrawColor(30, 60, 100)
  doc.setLineWidth(0.6)
  doc.line(14, y + 6, pageWidth - 14, y + 6)
  doc.setLineWidth(0.2)
  doc.line(14, y + 7.5, pageWidth - 14, y + 7.5)

  return y + 12
}

export type PdfSection = {
  heading?: string
  columns: string[]
  rows: Row[]
}

const tableTheme = {
  theme: 'grid' as const,
  styles: {
    fontSize: 8.5,
    cellPadding: 2.2,
    textColor: [30, 30, 30] as [number, number, number],
    lineColor: [40, 60, 90] as [number, number, number],
    lineWidth: 0.25,
    font: 'helvetica',
  },
  headStyles: {
    fillColor: [245, 247, 250] as [number, number, number],
    textColor: [20, 40, 70] as [number, number, number],
    fontStyle: 'bold' as const,
    halign: 'center' as const,
    lineColor: [40, 60, 90] as [number, number, number],
    lineWidth: 0.3,
  },
  alternateRowStyles: { fillColor: [255, 255, 255] as [number, number, number] },
  margin: { left: 14, right: 14 },
}

export function downloadReportPdf(options: {
  title: string
  filename: string
  documentNo?: string
  partyLabel?: string
  partyName?: string
  periodLabel?: string
  /** Override printed date/time (e.g. original invoice datetime). */
  metaDate?: string
  metaTime?: string
  columns: string[]
  rows: Row[]
  /** Extra tables drawn after the main table (e.g. stock in / stock out). */
  sections?: PdfSection[]
  /** Right-side totals block (Total, Advance, Balance, etc.) */
  totals?: { label: string; value: string; emphasize?: boolean }[]
  amountWords?: string
  note?: string
  footerNote?: string
  companyName?: string
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const now = formatNow()
  const date = options.metaDate || now.date
  const time = options.metaTime || now.time

  let y = drawHeader(doc, pageWidth, options.companyName)

  // Meta row: Date / Time / Doc No
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(30, 30, 30)
  doc.text(`Date  ${date}`, 14, y)
  doc.text(`Time  ${time}`, pageWidth / 2, y, { align: 'center' })
  doc.text(`Invoice No.  ${options.documentNo ?? '—'}`, pageWidth - 14, y, {
    align: 'right',
  })
  y += 7

  // Report title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(20, 40, 70)
  doc.text(options.title, 14, y)
  y += 6

  if (options.periodLabel) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(80, 80, 80)
    doc.text(`Period: ${options.periodLabel}`, 14, y)
    y += 6
  }

  if (options.partyName) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(30, 30, 30)
    doc.text(
      `${options.partyLabel ?? 'M/s.'} ${options.partyName}`,
      14,
      y,
    )
    y += 7
  }

  autoTable(doc, {
    startY: y,
    head: [options.columns],
    body: options.rows.map((r) => r.map(String)),
    ...tableTheme,
    columnStyles: {
      0: { halign: 'center', cellWidth: 14 },
    },
  })

  let cursorY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? y + 20

  for (const section of options.sections ?? []) {
    cursorY += 8
    if (section.heading) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(20, 40, 70)
      doc.text(section.heading, 14, cursorY)
      cursorY += 4
    }
    autoTable(doc, {
      startY: cursorY,
      head: [section.columns],
      body: section.rows.length
        ? section.rows.map((r) => r.map(String))
        : [['—', 'No records for this period']],
      ...tableTheme,
      columnStyles: {
        0: { halign: 'center', cellWidth: 14 },
      },
    })
    cursorY =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? cursorY + 20
  }

  cursorY += 8

  if (options.amountWords) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(30, 30, 30)
    doc.text('Amount in Words', 14, cursorY)
    doc.setFont('helvetica', 'normal')
    const words = doc.splitTextToSize(options.amountWords, pageWidth - 28)
    doc.text(words, 14, cursorY + 5)
    cursorY += 5 + words.length * 4.5 + 4
  }

  if (options.totals?.length) {
    const boxX = pageWidth - 90
    const rowH = 7
    const boxH = options.totals.length * rowH + 4
    doc.setDrawColor(40, 60, 90)
    doc.setLineWidth(0.3)
    doc.rect(boxX, cursorY - 3, 76, boxH)

    options.totals.forEach((t, i) => {
      const ty = cursorY + i * rowH
      doc.setFont('helvetica', t.emphasize ? 'bold' : 'normal')
      doc.setFontSize(9)
      doc.setTextColor(30, 30, 30)
      doc.text(t.label, boxX + 3, ty + 2)
      doc.text(t.value, boxX + 73, ty + 2, { align: 'right' })
      if (i < options.totals!.length - 1) {
        doc.setDrawColor(200, 205, 215)
        doc.line(boxX + 2, ty + 4.5, boxX + 74, ty + 4.5)
      }
    })
    cursorY += boxH + 6
  }

  if (options.note || options.footerNote) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8)
    doc.setTextColor(90, 90, 90)
    doc.text(
      `Note: ${options.note ?? options.footerNote ?? ''}`,
      14,
      cursorY,
    )
    cursorY += 10
  }

  // Signatures
  const sigY = Math.min(cursorY + 16, pageHeight - 28)
  doc.setDrawColor(40, 60, 90)
  doc.setLineWidth(0.3)
  doc.line(14, sigY, 70, sigY)
  doc.line(pageWidth - 70, sigY, pageWidth - 14, sigY)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(50, 50, 50)
  doc.text('Authorized Person Signature', 14, sigY + 5)
  doc.text('Receiver Signature', pageWidth - 14, sigY + 5, {
    align: 'right',
  })

  // Page footer
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(140, 140, 140)
    doc.text(
      `${companyInfo.name}  ·  Page ${i} of ${pages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' },
    )
  }

  doc.save(options.filename)
}

/** Backward-compatible table PDF — uses Glacier-style layout. */
export function downloadTablePdf(options: {
  title: string
  subtitle?: string
  filename: string
  columns: string[]
  rows: Row[]
  footerNote?: string
  partyName?: string
  totals?: { label: string; value: string; emphasize?: boolean }[]
  amountWords?: string
}) {
  const withSerial = options.rows.map((r, i) => [i + 1, ...r])
  const columns = ['S.No', ...options.columns]

  downloadReportPdf({
    title: options.title,
    filename: options.filename,
    periodLabel: options.subtitle,
    partyName: options.partyName,
    columns,
    rows: withSerial,
    footerNote: options.footerNote,
    totals: options.totals,
    amountWords: options.amountWords,
  })
}

type SaleLike = {
  id: string
  customer: string
  date: string
  time: string
  items: { name: string; qty: number; price: number }[]
  total: number
  paidAmount: number
  remaining: number
}

type StockInLike = {
  id: string
  supplier: string
  date: string
  time: string
  items: {
    productName: string
    qty: number
    buyingPrice: number
    unit?: string
  }[]
  totalCost: number
  paidAmount: number
  remaining: number
}

function formatMoney(n: number) {
  return n.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

/** Glacier-style sale invoice PDF. */
export function downloadSaleInvoicePdf(
  sale: SaleLike,
  company?: CompanyInfo,
) {
  if (company) setPdfCompanyInfo(company)
  const totalQty = sale.items.reduce((s, i) => s + i.qty, 0)
  downloadReportPdf({
    title: 'Sale Invoice',
    filename: `sale-invoice-${sale.id}.pdf`,
    documentNo: sale.id,
    companyName: company?.name || companyInfo.name,
    metaDate: sale.date,
    metaTime: sale.time,
    partyLabel: 'M/s.',
    partyName: sale.customer,
    columns: ['S.No', 'Description', 'Qty', 'Rate', 'Amount'],
    rows: sale.items.map((item, i) => [
      i + 1,
      item.name,
      item.qty,
      formatMoney(item.price),
      formatMoney(item.qty * item.price),
    ]),
    amountWords: amountInWords(sale.total),
    totals: [
      { label: 'Total Qty', value: String(totalQty) },
      { label: 'Total', value: formatMoney(sale.total), emphasize: true },
      { label: 'Advance', value: formatMoney(sale.paidAmount) },
      { label: 'Balance', value: formatMoney(sale.remaining) },
    ],
    note: 'All products are not returnable.',
  })
}

/** Glacier-style stock-in invoice PDF. */
export function downloadStockInInvoicePdf(
  receipt: StockInLike,
  company?: CompanyInfo,
) {
  if (company) setPdfCompanyInfo(company)
  const totalQty = receipt.items.reduce((s, i) => s + i.qty, 0)
  downloadReportPdf({
    title: 'Stock In Invoice',
    filename: `stock-in-invoice-${receipt.id}.pdf`,
    documentNo: receipt.id,
    companyName: company?.name || companyInfo.name,
    metaDate: receipt.date,
    metaTime: receipt.time,
    partyLabel: 'M/s.',
    partyName: receipt.supplier,
    columns: ['S.No', 'Description', 'Qty', 'Rate', 'Amount'],
    rows: receipt.items.map((item, i) => [
      i + 1,
      item.productName,
      `${item.qty}${item.unit ? ` ${item.unit}` : ''}`,
      formatMoney(item.buyingPrice),
      formatMoney(item.buyingPrice * item.qty),
    ]),
    amountWords: amountInWords(receipt.totalCost),
    totals: [
      { label: 'Total Qty', value: String(totalQty) },
      {
        label: 'Total',
        value: formatMoney(receipt.totalCost),
        emphasize: true,
      },
      { label: 'Advance', value: formatMoney(receipt.paidAmount) },
      { label: 'Balance', value: formatMoney(receipt.remaining) },
    ],
    note: 'Goods received as listed. Claims after delivery are not accepted.',
  })
}

