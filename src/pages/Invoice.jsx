
import { useParams, Link } from 'react-router-dom';
import { FileText, Printer, ArrowLeft } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { mockProducts } from '../mockData';
import toast from 'react-hot-toast';

export default function Invoice() {
  const { id } = useParams();

  // Demo order data
  const order = {
    _id: id,
    date: new Date().toLocaleDateString(),
    status: 'completed',
    customer: {
      name: 'John Doe',
      email: 'john@example.com',
      address: '123 Fake Street, City, 10000'
    },
    items: mockProducts.slice(0, 2).map(p => ({
      ...p,
      qty: 1
    }))
  };

  // Calculate invoice totals dynamically
  const subtotal = order.items.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );

  const tva = subtotal * 0.20;
  const total = subtotal + tva;

  // Print invoice
  const printInvoice = () => {
    window.print();
  };

  // Download actual PDF invoice
  const downloadPDF = () => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFillColor(30, 30, 50);
      doc.rect(0, 0, 210, 45, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(25);
      doc.setFont('helvetica', 'bold');
      doc.text('E-SHOP', 20, 23);

      doc.setFontSize(18);
      doc.text('INVOICE', 145, 23);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Premium Shopping Experience', 20, 33);
      doc.text(`Invoice #: ${order._id}`, 145, 33);
      doc.text(`Date: ${order.date}`, 145, 39);

      // Customer details
      doc.setTextColor(40, 40, 40);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('BILLED TO', 20, 62);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(order.customer.name, 20, 71);
      doc.text(order.customer.email, 20, 78);
      doc.text(order.customer.address, 20, 85);

      // Payment status
      doc.setFont('helvetica', 'bold');
      doc.text('PAYMENT STATUS', 145, 62);

      doc.setTextColor(20, 150, 90);
      doc.text('PAID', 145, 71);

      // Product table header
      let y = 105;

      doc.setFillColor(235, 232, 250);
      doc.rect(20, y - 7, 170, 13, 'F');

      doc.setTextColor(40, 40, 40);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);

      doc.text('PRODUCT', 23, y + 1);
      doc.text('QTY', 112, y + 1);
      doc.text('PRICE', 137, y + 1);
      doc.text('TOTAL', 168, y + 1);

      // Product rows
      y += 16;

      doc.setFont('helvetica', 'normal');

      order.items.forEach(item => {
        if (y > 255) {
          doc.addPage();
          y = 25;
        }

        const itemPrice = Number(item.price) || 0;
        const itemTotal = itemPrice * item.qty;

        doc.text(
          String(item.name).substring(0, 38),
          23,
          y
        );

        doc.text(String(item.qty), 115, y);

        doc.text(
          `$${itemPrice.toFixed(2)}`,
          137,
          y
        );

        doc.text(
          `$${itemTotal.toFixed(2)}`,
          168,
          y
        );

        doc.setDrawColor(220, 220, 220);
        doc.line(20, y + 5, 190, y + 5);

        y += 15;
      });

      // Invoice summary
      y += 12;

      if (y > 245) {
        doc.addPage();
        y = 30;
      }

      doc.setFontSize(10);

      doc.text('Subtotal:', 130, y);
      doc.text(`$${subtotal.toFixed(2)}`, 190, y, {
        align: 'right'
      });

      y += 10;

      doc.text('TVA (20%):', 130, y);
      doc.text(`$${tva.toFixed(2)}`, 190, y, {
        align: 'right'
      });

      y += 5;

      doc.setDrawColor(100, 100, 100);
      doc.line(125, y, 190, y);

      y += 12;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(100, 70, 220);

      doc.text('TOTAL:', 130, y);
      doc.text(`$${total.toFixed(2)}`, 190, y, {
        align: 'right'
      });

      // Footer
      y += 25;

      doc.setTextColor(100, 100, 100);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      doc.text(
        'Thank you for shopping with E-Shop!',
        105,
        y,
        { align: 'center' }
      );

      doc.setFontSize(8);
      doc.text(
        'This is a computer-generated invoice.',
        105,
        y + 8,
        { align: 'center' }
      );

      // Download PDF
      doc.save(`E-Shop-Invoice-${order._id}.pdf`);

      toast.success('Invoice PDF downloaded successfully!');

    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Unable to download invoice. Please try again.');
    }
  };

  return (
    <div className="section container fade-in">

      <div style={{ marginBottom: 24 }}>
        <Link
          to="/products"
          style={{
            color: 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>
      </div>

      <div className="invoice-page">

        {/* Invoice Header */}
        <div className="invoice-header">
          <div>
            <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>
              <span className="gradient-text">E-Shop</span>
            </h2>

            <p style={{ color: 'var(--text-muted)' }}>
              hello@eshop.com
              <br />
              +1 (555) 123-4567
              <br />
              Los Angeles, CA
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <h1
              style={{
                fontSize: '2.5rem',
                color: 'var(--primary-light)',
                marginBottom: 8,
                letterSpacing: 2
              }}
            >
              INVOICE
            </h1>

            <p style={{ fontWeight: 600 }}>
              Invoice # {order._id}
            </p>

            <p style={{ color: 'var(--text-muted)' }}>
              Date: {order.date}
            </p>
          </div>
        </div>

        {/* Customer Details */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 40,
            padding: 24,
            background: 'var(--bg3)',
            borderRadius: 'var(--card-radius)'
          }}
        >
          <div>
            <h4 style={{
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              fontSize: '0.8rem',
              letterSpacing: 1,
              marginBottom: 8
            }}>
              Billed To
            </h4>

            <p style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {order.customer.name}
            </p>

            <p style={{ color: 'var(--text-dim)' }}>
              {order.customer.email}
            </p>

            <p style={{ color: 'var(--text-dim)' }}>
              {order.customer.address}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <h4 style={{
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              fontSize: '0.8rem',
              letterSpacing: 1,
              marginBottom: 8
            }}>
              Payment Status
            </h4>

            <span
              className="badge badge-success"
              style={{ fontSize: '0.9rem', padding: '6px 12px' }}
            >
              Paid
            </span>
          </div>
        </div>

        {/* Products */}
        <table style={{ marginBottom: 40 }}>
          <thead>
            <tr>
              <th>Item</th>
              <th style={{ textAlign: 'center' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Price</th>
              <th style={{ textAlign: 'right' }}>Total</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map(item => (
              <tr key={item._id}>
                <td>
                  <div style={{ fontWeight: 600 }}>
                    {item.name}
                  </div>

                  <div style={{
                    color: 'var(--text-dim)',
                    fontSize: '0.85rem'
                  }}>
                    {item.category?.name}
                  </div>
                </td>

                <td style={{ textAlign: 'center' }}>
                  {item.qty}
                </td>

                <td style={{ textAlign: 'right' }}>
                  ${Number(item.price).toFixed(2)}
                </td>

                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  ${(Number(item.price) * item.qty).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: 300 }}>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 12,
              color: 'var(--text-muted)'
            }}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 12,
              color: 'var(--text-muted)'
            }}>
              <span>TVA (20%)</span>
              <span>${tva.toFixed(2)}</span>
            </div>

            <div className="divider"></div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.4rem',
              fontWeight: 800
            }}>
              <span>Total</span>

              <span style={{ color: 'var(--primary-light)' }}>
                ${total.toFixed(2)}
              </span>
            </div>

          </div>
        </div>

        {/* Action Buttons */}
        <div
          className="hide-on-print"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            marginTop: 60
          }}
        >
          <button
            className="btn btn-primary"
            onClick={printInvoice}
          >
            <Printer size={18} />
            Print Invoice
          </button>

          <button
            className="btn btn-outline"
            onClick={downloadPDF}
          >
            <FileText size={18} />
            Download PDF
          </button>
        </div>

      </div>

      {/* Print Styling */}
      <style>{`
        @media print {
          body {
            background: white;
            color: black;
          }

          .navbar, .footer, .hide-on-print {
            display: none !important;
          }

          .invoice-page {
            box-shadow: none;
            border: none;
            padding: 0;
            background: white;
          }

          .gradient-text {
            color: black !important;
            -webkit-text-fill-color: black;
          }

          table th {
            background: #f0f0f0 !important;
            color: black !important;
          }

          .badge-success {
            border: 1px solid #43e97b;
            color: #43e97b !important;
          }
        }
      `}</style>

    </div>
  );
}
