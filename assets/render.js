// HTML builders shared by the website and the PDF templates. Content comes from data.js (trusted, local).
const SUBJECTS = window.GUIDE.subjects;

function tableHTML(rows) {
  const [head, ...body] = rows;
  return `<div class="table-wrap"><table class="grid">
    <thead><tr>${head.map(c => `<th scope="col">${c.replace(/<\/?b>/g, '')}</th>`).join('')}</tr></thead>
    <tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

function kisiHTML(s) {
  return s.kisi.map(b =>
    b.break ? '<div class="page-break"></div>'   // starts a new page in the PDF; empty on the website
    : b.h ? `<h3 class="sub">${b.h}</h3>`
    : b.ul ? `<ul class="notes">${b.ul.map(li => `<li>${li}</li>`).join('')}</ul>`
    : tableHTML(b.table)
  ).join('');
}

function petaHTML(link) {
  return tableHTML([
    ['Mata Pelajaran', 'Fokus Materi', 'Lokasi Kelas', 'Toko Terkait di Hogsmeade'],
    ...SUBJECTS.map(s => [link ? `<b><a href="#${s.id}">${s.name}</a></b>` : `<b>${s.name}</b>`, s.fokus, s.lokasi, s.toko]),
  ]);
}
