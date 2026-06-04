import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const generatePDF = async (elementId, locationData, reportData) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(22);
        pdf.text("Know Your Road", 20, 20);
        
        pdf.setFontSize(14);
        pdf.text("Road Safety Assessment Report", 20, 30);
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        const date = new Date().toLocaleString();
        pdf.text(`Date & Time: ${date}`, 20, 40);
        pdf.text(`Report ID: KYR-${Math.floor(Math.random() * 100000)}`, 20, 45);
        
        if (locationData) {
            pdf.text(`Location: ${locationData.latitude.toFixed(5)}, ${locationData.longitude.toFixed(5)}`, 20, 50);
        }

        const canvas = await html2canvas(element, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        
        const imgWidth = pageWidth - 40;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 20, 60, imgWidth, imgHeight);
        
        pdf.save("Know_Your_Road_Report.pdf");
    } catch (error) {
        console.error("PDF generation failed", error);
        throw error;
    }
};
