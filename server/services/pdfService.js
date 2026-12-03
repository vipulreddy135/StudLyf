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

    // Header brand bar
    doc.rect(52, 48, 491, 4).fill('#F26522');
    doc.rect(52, 52, 491, 2).fill('#138808');

    doc.moveDown(1.4);
    doc.fillColor('#16140F').font('Helvetica-Bold').fontSize(20).text('STUDYLF');
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#737373')
      .text("India's Startup & Investor Ecosystem · Investment Offer Proposal");

    doc.moveDown(1);
    doc
      .rect(52, doc.y, 491, 36)
      .fillAndStroke('#FAFAF8', '#EAEAEA');
    doc
      .fillColor('#16140F')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(
        'NON-BINDING PROPOSAL NOTICE: This document outlines proposed investment terms for discussion purposes only and does not constitute a legally binding agreement unless formally executed by authorized signatories of both parties.',
        62,
        doc.y - 28,
        { width: 471 }
      );

    doc.moveDown(2);

    // Metadata Row
    const startY = doc.y;
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#16140F').text('Offer Reference:', 52, startY);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.id, 150, startY);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Offer Date:', 320, startY);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.offer_date, 395, startY);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Status:', 52, startY + 18);
    doc.font('Helvetica').fillColor('#F26522').text(offerDetails.status, 150, startY + 18);

    doc.font('Helvetica-Bold').fillColor('#16140F').text('Expiry Date:', 320, startY + 18);
    doc.font('Helvetica').fillColor('#737373').text(offerDetails.expiry_date, 395, startY + 18);

    doc.moveDown(2.2);

    // Parties
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('1. Parties');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.7);

    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor('#16140F')
      .text(`Investor: `, { continued: true })
      .font('Helvetica')
      .text(
        `${offerDetails.investor_name}${
          offerDetails.investor_org ? ` (${offerDetails.investor_org})` : ''
        } — ${offerDetails.investor_email}`
      );

    doc
      .font('Helvetica-Bold')
      .text(`Startup: `, { continued: true })
      .font('Helvetica')
      .text(
        `${offerDetails.startup_name} (${offerDetails.startup_industry}, ${offerDetails.startup_hq})`
      );

    doc
      .font('Helvetica-Bold')
      .text(`Founder Recipient: `, { continued: true })
      .font('Helvetica')
      .text(`${offerDetails.founder_name} — ${offerDetails.founder_email}`);

    doc.moveDown(1.2);

    // Proposed Investment
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('2. Proposed Investment');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.7);
    doc
      .font('Helvetica-Bold')
      .fontSize(13)
      .fillColor('#F26522')
      .text(offerDetails.proposed_amount);

    doc.moveDown(1);

    // Terms & Conditions
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#16140F').text('3. Terms & Conditions');
    doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
    doc.moveDown(0.6);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#16140F')
      .text(offerDetails.terms_and_conditions, { width: 491, lineGap: 3 });

    if (offerDetails.additional_conditions) {
      doc.moveDown(1);
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#16140F')
        .text('4. Additional Conditions');
      doc.moveTo(52, doc.y + 3).lineTo(543, doc.y + 3).stroke('#EAEAEA');
      doc.moveDown(0.6);
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#16140F')
        .text(offerDetails.additional_conditions, { width: 491, lineGap: 3 });
    }

    doc.moveDown(2);

    // Authorized Signature Block
    doc.moveTo(52, doc.y).lineTo(260, doc.y).stroke('#16140F');
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#16140F').text(offerDetails.signature_name);
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#737373')
      .text('Authorized Investor Signatory (Proposal)');

    doc.end();
  });
}
