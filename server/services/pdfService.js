import PDFDocument from 'pdfkit';

/**
 * Generates an official non-binding Investment Offer Proposal PDF buffer.
 */
export function generateOfferPdfBuffer(offerDetails) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 52 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Brand accent bars
    doc.rect(52, 48, 491, 4).fill('#281058');
    doc.rect(52, 52, 491, 2).fill('#D83290');

    doc.moveDown(1.3);
    doc.fillColor('#16140F').font('Helvetica-Bold').fontSize(20).text('STUDYLF');
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#737373')
      .text("India's Startup & Investor Ecosystem · Proposed Investment Offer");

    doc.moveDown(0.9);
    doc.rect(52, doc.y, 491, 40).fillAndStroke('#FAFAF8', '#EAEAEA');
    doc
      .fillColor('#16140F')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(
        'NON-BINDING PROPOSAL NOTICE: This document is a proposed investment offer generated for review and discussion. It is NOT a legally binding agreement unless formally executed through definitive legal documentation by authorized signatories of both parties.',
        62,
        doc.y - 31,
        { width: 471 }
      );

    doc.moveDown(2.2);

    const startY = doc.y;
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#16140F').text('Offer Reference:', 52, startY);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.id, 148, startY);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Offer Date:', 325, startY);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.offer_date, 398, startY);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Offer Status:', 52, startY + 16);
    doc.font('Helvetica-Bold').fillColor('#281058').text(offerDetails.status, 148, startY + 16);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Expiry Date:', 325, startY + 16);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.expiry_date, 398, startY + 16);

    doc.moveDown(2.2);

    // 1. Legal Parties
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('1. Parties');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#16140F')
      .text('Investor: ', { continued: true })
      .font('Helvetica')
      .text(
        `${offerDetails.investor_name}${
          offerDetails.investor_org ? ` (${offerDetails.investor_org})` : ''
        } — ${offerDetails.investor_email}`
      );
    if (offerDetails.investor_legal_details) {
      doc.font('Helvetica').fontSize(9).fillColor('#737373').text(`Investor Legal Entity: ${offerDetails.investor_legal_details}`);
    }

    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#16140F')
      .text('Startup: ', { continued: true })
      .font('Helvetica')
      .text(`${offerDetails.startup_name} (${offerDetails.startup_industry}, ${offerDetails.startup_hq})`);
    if (offerDetails.startup_legal_details) {
      doc.font('Helvetica').fontSize(9).fillColor('#737373').text(`Startup Legal Entity: ${offerDetails.startup_legal_details}`);
    }

    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#16140F')
      .text('Founder Recipient: ', { continued: true })
      .font('Helvetica')
      .text(`${offerDetails.founder_name} — ${offerDetails.founder_email}`);

    doc.moveDown(1.1);

    // 2. Proposed Investment Terms Summary
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('2. Proposed Investment Summary');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(12)
      .fillColor('#281058')
      .text(`${offerDetails.currency || 'INR'} ${offerDetails.proposed_amount}`);

    doc.moveDown(0.3);
    doc.font('Helvetica').fontSize(9.5).fillColor('#16140F');
    if (offerDetails.instrument_type) doc.text(`Instrument Type: ${offerDetails.instrument_type}`);
    if (offerDetails.valuation) doc.text(`Proposed Valuation / Cap: ${offerDetails.valuation}`);
    if (offerDetails.equity_terms) doc.text(`Equity / Ownership Terms: ${offerDetails.equity_terms}`);

    doc.moveDown(1);

    // 3. Terms & Conditions
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('3. Terms & Conditions');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.6);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#16140F')
      .text(offerDetails.terms_and_conditions, { width: 491, lineGap: 3 });

    if (offerDetails.additional_conditions) {
      doc.moveDown(0.9);
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('4. Additional Conditions & Due Dates');
      doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
      doc.moveDown(0.6);
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#16140F')
        .text(offerDetails.additional_conditions, { width: 491, lineGap: 3 });
    }

    doc.moveDown(2);

    const sigY = doc.y;
    doc.moveTo(52, sigY).lineTo(250, sigY).stroke('#16140F');
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#16140F').text(offerDetails.signature_name, 52, sigY + 6);
    doc.font('Helvetica').fontSize(8.5).fillColor('#737373').text('Authorized Investor Signatory (Proposal)', 52, sigY + 20);

    if (offerDetails.founder_signature_name) {
      doc.moveTo(310, sigY).lineTo(520, sigY).stroke('#138808');
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#16140F').text(offerDetails.founder_signature_name, 310, sigY + 6);
      doc.font('Helvetica').fontSize(8.5).fillColor('#138808').text('Founder Acceptance Confirmed', 310, sigY + 20);
    }

    doc.end();
  });
}
