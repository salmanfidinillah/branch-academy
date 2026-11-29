import { registerStdFonts } from 'pdfkit';
import Helvetica from 'pdfkit/standard-fonts/Helvetica';
import HelveticaBold from 'pdfkit/standard-fonts/HelveticaBold';
import Courier from 'pdfkit/standard-fonts/Courier';
registerStdFonts(Helvetica, HelveticaBold, Courier);
import { certificatePdf as render } from '../server/certificate.js';
export const certificatePdf = (certificate, origin) =>
  render(certificate, origin, { vectorQr: true });
