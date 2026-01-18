import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { FileText, Download, Loader2 } from 'lucide-react';

export const ReportExport: React.FC = () => {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        const dashboardElement = document.getElementById('dashboard-main-content');
        if (!dashboardElement) return;

        setIsExporting(true);
        try {
            const canvas = await html2canvas(dashboardElement, {
                backgroundColor: '#0c0f0c',
                scale: 2, // Higher quality
                logging: false,
                useCORS: true
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width / 2, canvas.height / 2]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
            pdf.save(`dashfinan-reporte-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error('Error exporting PDF:', error);
            alert('Error al generar el reporte. Por favor, intenta de nuevo.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-nature-900/50 hover:bg-nature-900 border border-nature-600/20 rounded-xl text-xs font-bold text-nature-400 transition-all active:scale-95 disabled:opacity-50"
        >
            {isExporting ? (
                <Loader2 size={14} className="animate-spin" />
            ) : (
                <Download size={14} />
            )}
            Reporte Mensual
        </button>
    );
};
