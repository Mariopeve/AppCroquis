// Export utilities for PNG and PDF

import Konva from 'konva';

export interface ExportOptions {
  title: string;
  timestamp: string;
  stage: Konva.Stage | null;
}

export interface ExportResult {
  success: boolean;
  blob?: Blob;
  error?: string;
}

/**
 * Generates a PNG export with header (title + timestamp) and drawing
 */
export async function exportPNG(options: ExportOptions): Promise<ExportResult> {
  const { title, timestamp, stage } = options;

  if (!stage) {
    return { success: false, error: 'No hay lienzo disponible para exportar.' };
  }

  try {
    // Get canvas dimensions from stage
    const canvasWidth = stage.width();
    const canvasHeight = stage.height();
    const pixelRatio = 2;

    // Hide UI layer before capture
    const uiLayer = stage.findOne('.ui-layer');
    if (uiLayer) uiLayer.hide();
    
    // Draw background color (white as per prompt phase 6 point 2)
    const bgColor = '#FFFFFF';

    // Calculate dimensions for export with header (at 2x)
    const headerHeight = 80 * pixelRatio;
    const padding = 20 * pixelRatio;
    const exportWidth = canvasWidth * pixelRatio;
    const exportHeight = (canvasHeight + 80 + 20 * 2) * pixelRatio;

    // Create an offscreen canvas for the export
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = exportWidth;
    exportCanvas.height = exportHeight;
    const ctx = exportCanvas.getContext('2d');

    if (!ctx) {
      if (uiLayer) uiLayer.show();
      return { success: false, error: 'No se pudo crear el contexto de dibujo.' };
    }

    // Fill background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, exportWidth, exportHeight);

    // Draw header
    ctx.fillStyle = '#613E3F'; // Text color
    ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || 'Croquis sin título', exportWidth / 2, padding + 30);

    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#7F838E'; // Muted color
    ctx.fillText(`Exportado: ${timestamp}`, exportWidth / 2, padding + 55);

    // Draw separator line
    ctx.strokeStyle = '#C6A59F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, headerHeight + padding);
    ctx.lineTo(exportWidth - padding, headerHeight + padding);
    ctx.stroke();

    // Draw the Konva stage content using toDataURL
    const dataURL = stage.toDataURL({
      pixelRatio: 2, // High quality
      mimeType: 'image/png',
    });

    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load stage image'));
      img.src = dataURL;
    });

    ctx.drawImage(img, padding, headerHeight + padding, canvasWidth, canvasHeight);

    // Convert to blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      exportCanvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create PNG blob'));
      }, 'image/png', 1.0);
    });

    return { success: true, blob };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Error desconocido al exportar PNG.' 
    };
  }
}

/**
 * Generates a PDF export with header and drawing
 * Uses browser's print-to-PDF capability for reliable output
 */
export async function exportPDF(options: ExportOptions): Promise<ExportResult> {
  const { title, timestamp, stage } = options;

  if (!stage) {
    return { success: false, error: 'No hay lienzo disponible para exportar.' };
  }

  try {
    // Get the stage as high-quality PNG
    const dataURL = stage.toDataURL({
      pixelRatio: 2,
      mimeType: 'image/png',
    });

    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load stage image'));
      img.src = dataURL;
    });

    // Create a print window with clean layout for PDF generation
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      return { success: false, error: 'No se pudo abrir la ventana de impresión. Verifique los bloqueadores de ventanas emergentes.' };
    }

    // Wait for the print window to be ready
    await new Promise<void>((resolve) => {
      if (printWindow.document.readyState === 'complete') {
        resolve();
      } else {
        printWindow.onload = () => resolve();
      }
    });

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${escapeHtml(title || 'CroquisPR')}</title>
        <style>
          @page { margin: 20mm; size: auto; }
          body { margin: 0; padding: 20px; font-family: system-ui, sans-serif; text-align: center; background: #EAE5D9; }
          .header { margin-bottom: 20px; }
          .title { font-size: 28px; font-weight: bold; color: #613E3F; margin-bottom: 8px; }
          .timestamp { font-size: 14px; color: #7F838E; }
          .drawing { max-width: 100%; height: auto; border: 1px solid #C6A59F; background: white; }
          @media print { 
            body { padding: 0; background: white; }
            .drawing { page-break-inside: avoid; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${escapeHtml(title || 'Croquis sin título')}</div>
          <div class="timestamp">Exportado: ${escapeHtml(timestamp)}</div>
        </div>
        <img class="drawing" src="${dataURL}" alt="${escapeHtml(title || 'Croquis')}" />
        <div class="no-print" style="margin-top: 20px; padding: 10px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px;">
          <strong>Instrucción:</strong> Use el diálogo de impresión del navegador para guardar como PDF.
          <button onclick="window.print()" style="margin-left: 10px; padding: 5px 15px; background: #D57340; color: white; border: none; border-radius: 4px; cursor: pointer;">Imprimir / Guardar como PDF</button>
        </div>
        <script>
          window.onload = function() {
            // Auto-trigger print dialog after a short delay
            setTimeout(function() { window.print(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();

    // Return a blob that represents a placeholder - the actual PDF is generated via print
    // We return success since the print window was opened
    return { success: true, blob: new Blob([''], { type: 'application/pdf' }) };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Error desconocido al exportar PDF.' 
    };
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Downloads a blob as a file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Shares a blob using the Web Share API if available
 */
export async function shareBlob(blob: Blob, filename: string, title: string): Promise<boolean> {
  if (!navigator.share) {
    return false;
  }

  try {
    const file = new File([blob], filename, { type: blob.type });
    await navigator.share({ files: [file], title });
    return true;
  } catch (error) {
    // User cancelled or sharing failed
    if (error instanceof Error && error.name === 'AbortError') {
      return false; // User cancelled
    }
    return false;
  }
}

/**
 * Checks if file sharing is supported
 */
export function canShare(): boolean {
  return navigator.share !== undefined;
}

/**
 * Checks if File System Access API is supported
 */
export function canUseFileSystemAccess(): boolean {
  return 'showSaveFilePicker' in window;
}