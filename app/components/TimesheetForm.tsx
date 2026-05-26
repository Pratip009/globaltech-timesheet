'use client';

import { useState } from 'react';
import { TimesheetData, defaultData } from '../types';
import PdfTemplate from './PdfTemplate';

type Step = 'form' | 'review';

export default function TimesheetForm() {
  const [step, setStep] = useState<Step>('form');
  const [data, setData] = useState<TimesheetData>(defaultData);
  const [downloading, setDownloading] = useState(false);

  const totalHours = data.days.reduce((sum, d) => sum + (parseFloat(d.hours) || 0), 0);

  const updateField = (key: keyof Omit<TimesheetData, 'days'>, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const updateDay = (index: number, field: 'date' | 'hours', value: string) => {
    setData((prev) => {
      const days = [...prev.days];
      days[index] = { ...days[index], [field]: value };
      return { ...prev, days };
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');

      const el = document.getElementById('pdf-preview');
      if (!el) return;

      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width * ratio, canvas.height * ratio);
      pdf.save(`timesheet-${data.consultantName || 'form'}-${data.weekEndingDate || 'draft'}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const sectionLabel = (text: string) => (
    <div
      style={{
        fontSize: '9px',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: 'var(--sage)',
        marginBottom: '20px',
        paddingBottom: '8px',
        borderBottom: '2px solid var(--sage)',
        display: 'inline-block',
      }}
    >
      {text}
    </div>
  );

  return (
    <>
      <PdfTemplate data={data} />

      <div className="min-h-screen" style={{ background: 'var(--cream)' }}>
        {/* Header */}
        <header
          className="fade-up"
          style={{
            borderBottom: '1px solid var(--line)',
            padding: '20px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div className="serif" style={{ fontSize: '22px', lineHeight: 1 }}>
              Global Tech Services
            </div>
            <div className="mono" style={{ fontSize: '10px', color: 'var(--rust)', letterSpacing: '0.15em', marginTop: '2px' }}>
              WEEKLY TIMESHEET
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['form', 'review'] as Step[]).map((s, i) => (
              <span
                key={s}
                className={`step-pill ${step === s ? 'active' : step === 'review' && s === 'form' ? 'done' : 'pending'}`}
              >
                <span style={{ fontSize: '9px' }}>{i + 1}</span>
                {s === 'form' ? 'Fill Form' : 'Review & Download'}
              </span>
            ))}
          </div>
        </header>

        <main style={{ maxWidth: '680px', margin: '0 auto', padding: '40px 24px' }}>
          {/* ─── STEP 1: FORM ─── */}
          {step === 'form' && (
            <div className="fade-up">
              <h1 className="serif" style={{ fontSize: '32px', marginBottom: '4px' }}>
                Fill Your Timesheet
              </h1>
              <p className="mono" style={{ fontSize: '12px', color: '#888', marginBottom: '40px' }}>
                Complete all fields below, then proceed to review.
              </p>

              {/* General Information */}
              <section style={{ marginBottom: '36px' }}>
                {sectionLabel('General Information')}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px 32px' }}>
                  {(
                    [
                      ['consultantName', 'Consultant Name'],
                      ['clientName', 'Client Name'],
                      ['clientManagerName', 'Client Manager Name'],
                      ['date', 'Date'],
                      ['weekEndingDate', 'Week Ending Date'],
                    ] as [keyof Omit<TimesheetData, 'days'>, string][]
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="field-label" style={{ display: 'block', marginBottom: '4px' }}>
                        {label}
                      </label>
                      <input
                        className="field-input"
                        type={key === 'date' || key === 'weekEndingDate' ? 'date' : 'text'}
                        value={data[key]}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder={key === 'date' || key === 'weekEndingDate' ? '' : `Enter ${label.toLowerCase()}`}
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Daily Hours */}
              <section style={{ marginBottom: '36px' }}>
                {sectionLabel('Daily Hours')}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '110px 1fr 90px',
                    gap: '0 16px',
                    marginBottom: '8px',
                    paddingBottom: '6px',
                    borderBottom: '1.5px solid var(--ink)',
                  }}
                >
                  <span className="field-label">Day</span>
                  <span className="field-label">Date</span>
                  <span className="field-label" style={{ textAlign: 'right' }}>Hours</span>
                </div>

                {data.days.map((d, i) => (
                  <div
                    key={d.day}
                    className="day-row slide-in"
                    style={{ animationDelay: `${i * 0.07}s`, gridTemplateColumns: '110px 1fr 90px' }}
                  >
                    <span className="mono" style={{ fontSize: '13px', fontWeight: '500' }}>
                      {d.day}
                    </span>
                    <input
                      className="field-input"
                      type="date"
                      value={d.date}
                      onChange={(e) => updateDay(i, 'date', e.target.value)}
                    />
                    <input
                      className="field-input"
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={d.hours}
                      onChange={(e) => updateDay(i, 'hours', e.target.value)}
                      placeholder="0"
                      style={{ textAlign: 'right' }}
                    />
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '16px',
                    padding: '10px 16px',
                    background: 'var(--ink)',
                    color: 'var(--cream)',
                  }}
                >
                  <span className="mono" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Total Hours for Week
                  </span>
                  <span className="serif" style={{ fontSize: '20px' }}>{totalHours}</span>
                </div>
              </section>

              {/* Signatures */}
              <section style={{ marginBottom: '36px' }}>
                {sectionLabel('Signatures')}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '28px 32px' }}>
                  {(
                    [
                      ['clientManagerSignature', 'Client Manager Signature'],
                      ['consultantSignature', 'Consultant Signature'],
                      ['signatureDate', 'Signature Date'],
                    ] as [keyof Omit<TimesheetData, 'days'>, string][]
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="field-label" style={{ display: 'block', marginBottom: '4px' }}>
                        {label}
                      </label>
                      <input
                        className="field-input"
                        type={key === 'signatureDate' ? 'date' : 'text'}
                        value={data[key]}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder={key !== 'signatureDate' ? 'Enter name' : ''}
                        style={
                          key !== 'signatureDate'
                            ? { fontStyle: 'italic', fontFamily: 'Georgia, serif', fontSize: '15px' }
                            : {}
                        }
                      />
                    </div>
                  ))}
                </div>
              </section>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-primary" onClick={() => setStep('review')}>
                  Review →
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 2: REVIEW ─── */}
          {step === 'review' && (
            <div className="fade-up">
              <h1 className="serif" style={{ fontSize: '32px', marginBottom: '4px' }}>
                Review & Download
              </h1>
              <p className="mono" style={{ fontSize: '12px', color: '#888', marginBottom: '40px' }}>
                Verify details before downloading your PDF.
              </p>

              <div className="review-card" style={{ marginBottom: '28px' }}>
                {/* Company header */}
                <div style={{ textAlign: 'center', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--line)' }}>
                  <div className="serif" style={{ fontSize: '18px' }}>Global Tech Services, Inc.</div>
                  <div className="mono" style={{ fontSize: '9px', color: '#888', marginTop: '4px' }}>
                    591, Summit Avenue, Suite No. 412, New Jersey, NJ 07306
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '10px',
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      marginTop: '10px',
                      color: 'var(--rust)',
                    }}
                  >
                    Weekly Time Sheets
                  </div>
                </div>

                {/* Meta fields */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0', marginBottom: '24px' }}>
                  {[
                    ['Week Ending Date', data.weekEndingDate],
                    ['Date', data.date],
                    ['Consultant Name', data.consultantName],
                    ['Client Name', data.clientName],
                    ['Client Manager Name', data.clientManagerName],
                    ['Total Hours for Week', String(totalHours)],
                    ['Client Manager Signature', data.clientManagerSignature],
                    ['Consultant Signature', data.consultantSignature],
                    ['Signature Date', data.signatureDate],
                  ].map(([label, value]) => (
                    <div key={label} className="review-row" style={{ flexDirection: 'column', gap: '2px', padding: '10px 12px' }}>
                      <span className="field-label">{label}</span>
                      <span
                        className="mono"
                        style={{
                          fontSize: '14px',
                          fontStyle: label.includes('Signature') && label !== 'Signature Date' ? 'italic' : 'normal',
                          fontFamily: label.includes('Signature') && label !== 'Signature Date' ? 'Georgia, serif' : undefined,
                        }}
                      >
                        {value || '—'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Days table */}
                <div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 80px',
                      padding: '8px 12px',
                      background: 'var(--ink)',
                      color: 'var(--cream)',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '10px', letterSpacing: '0.1em' }}>WEEKDAY</span>
                    <span className="mono" style={{ fontSize: '10px', letterSpacing: '0.1em' }}>DATE</span>
                    <span className="mono" style={{ fontSize: '10px', letterSpacing: '0.1em', textAlign: 'right' }}>HRS</span>
                  </div>
                  {data.days.map((d, i) => (
                    <div
                      key={d.day}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 80px',
                        padding: '8px 12px',
                        background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.03)',
                        borderBottom: '1px solid var(--line)',
                      }}
                    >
                      <span className="mono" style={{ fontSize: '13px' }}>{d.day}</span>
                      <span className="mono" style={{ fontSize: '13px', color: '#888' }}>{d.date || '—'}</span>
                      <span className="mono" style={{ fontSize: '13px', textAlign: 'right' }}>{d.hours || '0'}</span>
                    </div>
                  ))}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      background: 'var(--rust)',
                      color: 'white',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Total
                    </span>
                    <span className="serif" style={{ fontSize: '18px' }}>{totalHours} hrs</span>
                  </div>
                </div>

                {/* Signature area */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginTop: '28px' }}>
                  {[
                    { label: 'Client Manager Signature', value: data.clientManagerSignature },
                    { label: 'Consultant Signature', value: data.consultantSignature },
                    { label: 'Date', value: data.signatureDate },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div style={{ borderBottom: '1px solid var(--ink)', height: '32px', marginBottom: '4px', position: 'relative' }}>
                        {value && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: '4px',
                              left: '0',
                              fontSize: label === 'Date' ? '12px' : '16px',
                              fontStyle: label !== 'Date' ? 'italic' : 'normal',
                              fontFamily: label !== 'Date' ? 'Georgia, serif' : 'inherit',
                            }}
                          >
                            {value}
                          </span>
                        )}
                      </div>
                      <span className="field-label">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button className="btn-outline" onClick={() => setStep('form')}>
                  ← Edit
                </button>
                <button className="btn-download" onClick={handleDownload} disabled={downloading}>
                  {downloading ? (
                    <>
                      <span
                        style={{
                          display: 'inline-block',
                          width: '14px',
                          height: '14px',
                          border: '2px solid rgba(255,255,255,0.4)',
                          borderTopColor: 'white',
                          borderRadius: '50%',
                          animation: 'spin 0.6s linear infinite',
                        }}
                      />
                      Generating…
                    </>
                  ) : (
                    <>↓ Download PDF</>
                  )}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}