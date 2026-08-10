import { formatDate, formatCurrency, calculateNights } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface SuccessData {
  bookingId: string;
  guestName: string;
  room: string;
}

interface BookingData {
  fullName: string;
  fatherName?: string;
  gender: string;
  dateOfBirth: string;
  nationality: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  idType: string;
  idNumber: string;
  checkInDate: string;
  expectedCheckOut: string;
  adults: number;
  children: number;
  totalAmount: number;
  advancePaid: number;
  paymentMethod: string;
  specialNotes?: string;
}

interface RoomData {
  number: string;
  type: string;
  price: number;
}

export function printRegistrationForm(
  success: SuccessData,
  booking: BookingData,
  room: RoomData | null
) {
  const nights = calculateNights(booking.checkInDate, booking.expectedCheckOut);
  const win = window.open("", "_blank");
  if (!win) return;

  const formatShortDate = (d: string | Date) => {
    if (!d) return "";
    const date = new Date(d);
    return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear()}`;
  };

  const currentDate = new Date();
  const formatShortDateTime = (d: string | Date) => {
     const date = new Date(d);
     return formatShortDate(d) + ", " + date.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'});
  };

  const totalDebit = booking.totalAmount;
  let totalCredit = booking.advancePaid || 0;

  let transactionsHtml = `
    <tr>
      <td>${success.bookingId}</td>
      <td>${formatShortDate(booking.checkInDate)}</td>
      <td>${booking.fullName}</td>
      <td>${success.room}</td>
      <td style="max-width: 150px; word-wrap: break-word;">Room Charge</td>
      <td>1</td>
      <td>${formatCurrency(booking.totalAmount)}</td>
      <td></td>
    </tr>
  `;

  if (booking.advancePaid > 0) {
    transactionsHtml += `
      <tr>
        <td>${success.bookingId}</td>
        <td>${formatShortDate(new Date())}</td>
        <td>${booking.fullName}</td>
        <td>N/A</td>
        <td style="max-width: 150px; word-wrap: break-word;">Advance Payment Processed<br>(Gateway Connection -<br>Cloudbeds Payments)</td>
        <td></td>
        <td></td>
        <td>${formatCurrency(booking.advancePaid)}</td>
      </tr>
    `;
  }

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Guest Folio - ${success.bookingId}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #000; padding: 40px; }
    
    /* Top Header */
    .top-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
    .top-header .date { font-size: 11px; }
    .top-header .title-center { text-align: center; flex-grow: 1; }
    .top-header .title-center div:first-child { font-size: 11px; }
    .top-header .title-center div:last-child { font-size: 11px; margin-top: 4px; }
    
    /* Main Header */
    .main-header { display: flex; justify-content: space-between; margin-bottom: 40px; }
    .guest-info h1 { font-size: 32px; font-weight: normal; margin-bottom: 15px; }
    .guest-info .res-id { font-size: 16px; font-weight: normal; }
    
    .hotel-info { text-align: right; font-size: 11px; line-height: 1.4; }
    .hotel-info .hotel-name { font-weight: bold; }
    
    /* Contact Info */
    .contact-info { margin-bottom: 30px; line-height: 1.8; }
    .contact-info strong { font-weight: bold; }
    .email-btn { display: inline-block; background-color: #555; color: white; padding: 4px 8px; text-decoration: none; border-radius: 2px; margin-top: 5px; font-size: 11px; }
    
    /* Tables */
    table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
    th { text-align: left; font-weight: bold; font-size: 10px; border-bottom: 1px solid #eee; padding-bottom: 8px; vertical-align: bottom; }
    td { padding: 12px 0; font-size: 11px; vertical-align: top; }
    
    /* Table 1 Specific */
    .table-1 th { border-bottom: 1px solid #f0f0f0; }
    .table-1 td { border-bottom: 1px solid #f0f0f0; padding: 8px 0; }
    
    /* Table 2 Specific */
    .table-2 th { border-bottom: none; }
    .table-2 td { padding-top: 15px; }
    
    /* Totals */
    .totals { border-top: 1px solid #eee; padding-top: 12px; display: flex; justify-content: flex-end; gap: 40px; margin-bottom: 40px; }
    .totals div { text-align: right; }
    .totals .label { margin-right: 20px; }
    
    /* Signature Line */
    .signature-container { margin-top: 60px; display: flex; justify-content: space-between; }
    .signature-box { width: 40%; text-align: center; border-top: 1px solid #000; padding-top: 10px; font-size: 11px; }
    
    @media print {
      body { padding: 20px; }
      .email-btn { background-color: #555 !important; color: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>

  <div class="top-header">
    <div class="date">${formatShortDateTime(currentDate)}</div>
    <div class="title-center">
      <div>Presque Isle Hotel - Nextgen dashboard</div>
      <div>Guest Folio</div>
    </div>
    <div style="width: 100px;"></div>
  </div>

  <div class="main-header">
    <div class="guest-info">
      <h1>${booking.fullName}</h1>
      <div class="res-id">${success.bookingId}</div>
    </div>
    <div class="hotel-info">
      <div class="hotel-name">Presque Isle Hotel</div>
      <div>116 Main St</div>
      <div>Presque Isle Maine 04769</div>
      <div>1-207-764-6504</div>
      <div>welcome@presqueislehotel.com</div>
    </div>
  </div>

  <div class="contact-info">
    <div><strong>Email</strong> ${booking.email || ""}</div>
    <div><strong>Phone</strong> ${booking.phone || ""}</div>
    ${booking.email ? `<a href="mailto:${booking.email}" class="email-btn">mailto:${booking.email}</a>` : ""}
  </div>

  <table class="table-1">
    <thead>
      <tr>
        <th>CHECK-IN</th>
        <th>CHECK-<br>OUT</th>
        <th>NIGHTS</th>
        <th>RESERVATION<br>DATE:</th>
        <th>SOURCE</th>
        <th>ORIGIN</th>
        <th>SOURCE<br>RESERVATION ID</th>
        <th>CANCELLATION FEE</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${formatShortDate(booking.checkInDate)}</td>
        <td>${formatShortDate(booking.expectedCheckOut)}</td>
        <td>${nights}</td>
        <td>${formatShortDate(booking.checkInDate)}</td>
        <td>Booking.com</td>
        <td></td>
        <td>${success.bookingId}</td>
        <td>$0.00</td>
      </tr>
    </tbody>
  </table>

  <table class="table-2">
    <thead>
      <tr>
        <th>RES ID</th>
        <th>DATE/TIME</th>
        <th>NAME</th>
        <th>ROOM</th>
        <th>TYPE</th>
        <th>QUANTITY</th>
        <th>DEBIT</th>
        <th>CREDIT</th>
      </tr>
    </thead>
    <tbody>
      ${transactionsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="label">Total</div>
    <div style="width: 80px; text-align: left;">USD ${(totalDebit || 0).toFixed(2)}</div>
    <div style="width: 80px; text-align: left;">USD ${(totalCredit || 0).toFixed(2)}</div>
  </div>

  <div class="signature-container">
    <div class="signature-box">Guest Signature</div>
    <div class="signature-box">Receptionist Signature</div>
  </div>

  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`);
  win.document.close();
}

export function printGuestFolio(booking: {
  bookingId: string;
  guest: {
    fullName: string;
    phone: string;
    email?: string | null;
    address: string;
    city: string;
    country: string;
  };
  room: { number: string; type: string; price: number };
  checkInDate: string | Date;
  actualCheckOut?: string | Date | null;
  expectedCheckOut: string | Date;
  adults: number;
  children: number;
  totalAmount: number;
  advancePaid: number;
  payments: { amount: number; method: string; paymentDate: string | Date; status: string }[];
}) {
  const checkOut = booking.actualCheckOut || booking.expectedCheckOut;
  const nights = calculateNights(booking.checkInDate, checkOut);
  
  const formatShortDate = (d: string | Date) => {
    const date = new Date(d);
    return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear()}`;
  };

  const currentDate = new Date();
  const formatShortDateTime = (d: string | Date) => {
     const date = new Date(d);
     return formatShortDate(d) + ", " + date.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'});
  };

  const totalDebit = booking.totalAmount;
  let totalCredit = 0;
  
  let transactionsHtml = `
    <tr>
      <td>${booking.bookingId}</td>
      <td>${formatShortDate(booking.checkInDate)}</td>
      <td>${booking.guest.fullName}</td>
      <td>${booking.room.number}</td>
      <td style="max-width: 150px; word-wrap: break-word;">Room Charge</td>
      <td>1</td>
      <td>${formatCurrency(booking.totalAmount)}</td>
      <td></td>
    </tr>
  `;

  booking.payments.forEach(p => {
    totalCredit += p.amount;
    transactionsHtml += `
      <tr>
        <td>${booking.bookingId}</td>
        <td>${formatShortDate(p.paymentDate)}</td>
        <td>${booking.guest.fullName}</td>
        <td>N/A</td>
        <td style="max-width: 150px; word-wrap: break-word;">Payment Processed<br>(Gateway Connection -<br>Cloudbeds Payments)</td>
        <td></td>
        <td></td>
        <td>${formatCurrency(p.amount)}</td>
      </tr>
    `;
  });

  const win = window.open("", "_blank");
  if (!win) return;

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Guest Folio - ${booking.bookingId}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #000; padding: 40px; }
    
    /* Top Header */
    .top-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
    .top-header .date { font-size: 11px; }
    .top-header .title-center { text-align: center; flex-grow: 1; }
    .top-header .title-center div:first-child { font-size: 11px; }
    .top-header .title-center div:last-child { font-size: 11px; margin-top: 4px; }
    
    /* Main Header */
    .main-header { display: flex; justify-content: space-between; margin-bottom: 40px; }
    .guest-info h1 { font-size: 32px; font-weight: normal; margin-bottom: 15px; }
    .guest-info .res-id { font-size: 16px; font-weight: normal; }
    
    .hotel-info { text-align: right; font-size: 11px; line-height: 1.4; }
    .hotel-info .hotel-name { font-weight: bold; }
    
    /* Contact Info */
    .contact-info { margin-bottom: 30px; line-height: 1.8; }
    .contact-info strong { font-weight: bold; }
    .email-btn { display: inline-block; background-color: #555; color: white; padding: 4px 8px; text-decoration: none; border-radius: 2px; margin-top: 5px; font-size: 11px; }
    
    /* Tables */
    table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
    th { text-align: left; font-weight: bold; font-size: 10px; border-bottom: 1px solid #eee; padding-bottom: 8px; vertical-align: bottom; }
    td { padding: 12px 0; font-size: 11px; vertical-align: top; }
    
    /* Table 1 Specific */
    .table-1 th { border-bottom: 1px solid #f0f0f0; }
    .table-1 td { border-bottom: 1px solid #f0f0f0; padding: 8px 0; }
    
    /* Table 2 Specific */
    .table-2 th { border-bottom: none; }
    .table-2 td { padding-top: 15px; }
    
    /* Totals */
    .totals { border-top: 1px solid #eee; padding-top: 12px; display: flex; justify-content: flex-end; gap: 40px; }
    .totals div { text-align: right; }
    .totals .label { margin-right: 20px; }
    
    @media print {
      body { padding: 20px; }
      .email-btn { background-color: #555 !important; color: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>

  <div class="top-header">
    <div class="date">${formatShortDateTime(currentDate)}</div>
    <div class="title-center">
      <div>Presque Isle Hotel - Nextgen dashboard</div>
      <div>Guest Folio</div>
    </div>
    <div style="width: 100px;"></div> <!-- Spacer for flex balance -->
  </div>

  <div class="main-header">
    <div class="guest-info">
      <h1>${booking.guest.fullName}</h1>
      <div class="res-id">${booking.bookingId}</div>
    </div>
    <div class="hotel-info">
      <div class="hotel-name">Presque Isle Hotel</div>
      <div>116 Main St</div>
      <div>Presque Isle Maine 04769</div>
      <div>1-207-764-6504</div>
      <div>welcome@presqueislehotel.com</div>
    </div>
  </div>

  <div class="contact-info">
    <div><strong>Email</strong> ${booking.guest.email || ""}</div>
    <div><strong>Phone</strong> ${booking.guest.phone || ""}</div>
    ${booking.guest.email ? `<a href="mailto:${booking.guest.email}" class="email-btn">mailto:${booking.guest.email}</a>` : ""}
  </div>

  <table class="table-1">
    <thead>
      <tr>
        <th>CHECK-IN</th>
        <th>CHECK-<br>OUT</th>
        <th>NIGHTS</th>
        <th>RESERVATION<br>DATE:</th>
        <th>SOURCE</th>
        <th>ORIGIN</th>
        <th>SOURCE<br>RESERVATION ID</th>
        <th>CANCELLATION FEE</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${formatShortDate(booking.checkInDate)}</td>
        <td>${formatShortDate(checkOut)}</td>
        <td>${nights}</td>
        <td>${formatShortDate(booking.checkInDate)}</td>
        <td>Booking.com</td>
        <td></td>
        <td>${booking.bookingId}</td>
        <td>$0.00</td>
      </tr>
    </tbody>
  </table>

  <table class="table-2">
    <thead>
      <tr>
        <th>RES ID</th>
        <th>DATE/TIME</th>
        <th>NAME</th>
        <th>ROOM</th>
        <th>TYPE</th>
        <th>QUANTITY</th>
        <th>DEBIT</th>
        <th>CREDIT</th>
      </tr>
    </thead>
    <tbody>
      ${transactionsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="label">Total</div>
    <div style="width: 80px; text-align: left;">USD ${(totalDebit || 0).toFixed(2)}</div>
    <div style="width: 80px; text-align: left;">USD ${(totalCredit || 0).toFixed(2)}</div>
  </div>

  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`);
  win.document.close();
}
