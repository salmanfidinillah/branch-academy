import React from 'react';
import { ArrowUpRight, GitBranch } from 'lucide-react';

const formatDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

export function BadgeArt({ courseId, size = 80, alt = '' }) {
  return (
    <img
      className="badge-art"
      src={'/badges/' + courseId.toLowerCase() + '.webp'}
      width={size}
      height={size}
      alt={alt}
    />
  );
}

export function CertificateSheet({ certificate, sample = false }) {
  return (
    <figure
      className="certificate-sheet"
      aria-label={sample ? 'Contoh desain sertifikat' : 'Sertifikat kelulusan Branch Academy'}
    >
      <div className="certificate-sheet-body">
        <div className="certificate-sheet-top">
          <span>
            <GitBranch size={20} /> Branch Academy
          </span>
          {sample && <span className="certificate-sample">CONTOH</span>}
        </div>
        <p className="certificate-caption">SERTIFIKAT PENYELESAIAN</p>
        <p className="certificate-name">{certificate?.name ?? 'Nama Peserta'}</p>
        <p>Telah menyelesaikan jalur belajar</p>
        <strong>Git &amp; GitHub dari Nol</strong>
      </div>
      <figcaption>
        <div>
          <span>LULUS</span>
          <strong>
            {certificate
              ? formatDate.format(new Date(certificate.passedAt))
              : formatDate.format(new Date())}
          </strong>
        </div>
        <div>
          <span>KODE SERTIFIKAT</span>
          {certificate ? (
            <a href={'/verifikasi/' + certificate.code}>
              {certificate.code} <ArrowUpRight size={14} />
            </a>
          ) : (
            <strong>CONTOH</strong>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
