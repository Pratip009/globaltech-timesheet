'use client';
import { TimesheetData } from '../types';

interface Props {
  data: TimesheetData;
}

export default function PdfTemplate({ data }: Props) {
  const totalHours = data.days.reduce((sum, d) => sum + (parseFloat(d.hours) || 0), 0);

  return (
    <div
      id="pdf-preview"
      style={{
        fontFamily: 'Arial, sans-serif',
        background: 'white',
        width: '794px',
        padding: '48px',
        position: 'absolute',
        left: '-9999px',
        top: '0',
        color: '#111',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px', borderBottom: '2px solid #111', paddingBottom: '16px' }}>
        <div style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '1px' }}>
          Global Tech Services, Inc.
        </div>
        <div style={{ fontSize: '11px', color: '#555', marginTop: '4px' }}>
          591, Summit Avenue, Suite No. 412, New Jersey, NJ 07306
        </div>
        <div style={{ fontSize: '15px', fontWeight: 'bold', marginTop: '10px', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Weekly Time Sheets
        </div>
      </div>

      {/* Meta info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {[
          ['Week Ending Date', data.weekEndingDate],
          ['Date', data.date],
          ['Consultant Name', data.consultantName],
          ['Client Name', data.clientName],
          ['Client Manager Name', data.clientManagerName],
          ['Total Hours for Week', String(totalHours)],
        ].map(([label, value]) => (
          <div key={label} style={{ borderBottom: '1px solid #ccc', paddingBottom: '6px' }}>
            <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1px', color: '#888', marginBottom: '2px' }}>
              {label}
            </div>
            <div style={{ fontSize: '13px', fontWeight: '500' }}>{value || '—'}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '32px' }}>
        <thead>
          <tr style={{ background: '#111', color: 'white' }}>
            <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: '11px', letterSpacing: '1px' }}>WEEKDAY</th>
            <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: '11px', letterSpacing: '1px' }}>DATE</th>
            <th style={{ padding: '10px 14px', textAlign: 'right', fontSize: '11px', letterSpacing: '1px' }}>HOURS</th>
          </tr>
        </thead>
        <tbody>
          {data.days.map((d, i) => (
            <tr key={d.day} style={{ background: i % 2 === 0 ? '#f9f9f9' : 'white' }}>
              <td style={{ padding: '10px 14px', fontSize: '12px' }}>{d.day}</td>
              <td style={{ padding: '10px 14px', fontSize: '12px' }}>{d.date || '—'}</td>
              <td style={{ padding: '10px 14px', fontSize: '12px', textAlign: 'right' }}>{d.hours || '0'}</td>
            </tr>
          ))}
          <tr style={{ background: '#111', color: 'white' }}>
            <td colSpan={2} style={{ padding: '10px 14px', fontSize: '12px', fontWeight: 'bold' }}>
              Total Hours for Week
            </td>
            <td style={{ padding: '10px 14px', fontSize: '12px', fontWeight: 'bold', textAlign: 'right' }}>
              {totalHours}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Signature area — now renders entered values */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '32px', marginTop: '24px' }}>
        {[
          { label: 'Client Manager Signature', value: data.clientManagerSignature },
          { label: 'Consultant Signature',     value: data.consultantSignature },
          { label: 'Date',                     value: data.signatureDate },
        ].map(({ label, value }) => (
          <div key={label}>
            <div style={{ position: 'relative', borderBottom: '1px solid #333', height: '40px', marginBottom: '6px' }}>
              {value && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: '6px',
                    left: '0',
                    fontSize: label === 'Date' ? '12px' : '18px',
                    fontStyle: label !== 'Date' ? 'italic' : 'normal',
                    fontFamily: label !== 'Date' ? 'Georgia, serif' : 'Arial, sans-serif',
                    color: '#1a1a2e',
                  }}
                >
                  {value}
                </span>
              )}
            </div>
            <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1px', color: '#888' }}>
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}