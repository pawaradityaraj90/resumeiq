import html2pdf from "html2pdf.js";

export function exportToPDF(element, filename = "document.pdf") {
  return html2pdf()
    .set({
      margin: 10,
      filename,
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    })
    .from(element)
    .save();
}

export function exportTextAsPDF(text, filename = "report.pdf") {
  const div = document.createElement("div");
  div.style.padding = "20px";
  div.style.fontFamily = "Arial";
  div.style.whiteSpace = "pre-wrap";
  div.innerText = text;
  document.body.appendChild(div);
  return html2pdf().from(div).save(filename).then(() => document.body.removeChild(div));
}