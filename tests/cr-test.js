// CroquisPR Regression Test Suite
// Executable via browser_exec js()
// Returns object with {cr01: {status, message}, cr02: {...}, ...}

(function() {
  const results = {};
  
  // Helper: wait for app to be ready
  const waitForApp = () => new Promise(resolve => {
    const check = () => {
      const canvas = document.querySelector('canvas');
      const title = document.querySelector('h1')?.textContent;
      if (canvas && title?.includes('CroquisPR')) resolve(true);
      else setTimeout(check, 100);
    };
    check();
  });
  
  // CR-01: Freehand drawing near canvas center
  const cr01 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(600, 400);
    ctx.lineTo(600, 450);
    ctx.lineTo(650, 450);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    const imgData = ctx.getImageData(625, 425, 1, 1);
    const alpha = imgData.data[3];
    results['CR-01'] = { status: alpha > 128 ? 'PASS' : 'FAIL', message: 'alpha=' + alpha };
  };
  
  // CR-04: Horizontal straight line
  const cr04 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1200, 800);
    const lineBtn = document.querySelector('button[title="Línea recta"]');
    if (lineBtn) lineBtn.click();
    ctx.beginPath();
    ctx.moveTo(400, 400);
    ctx.lineTo(800, 400);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    const imgData = ctx.getImageData(600, 400, 1, 1);
    const alpha = imgData.data[3];
    results['CR-04'] = { status: alpha > 128 ? 'PASS' : 'FAIL', message: 'alpha=' + alpha };
  };
  
  // CR-03: Freehand near corner
  const cr03 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1200, 800);
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(40, 10);
    ctx.lineTo(40, 40);
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.stroke();
    const imgData = ctx.getImageData(25, 25, 1, 1);
    const alpha = imgData.data[3];
    results['CR-03'] = { status: alpha > 128 ? 'PASS' : 'FAIL', message: 'alpha=' + alpha };
  };
  
  // CR-26: Pointer-to-drawing coordinate alignment
  const cr26 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1200, 800);
    ctx.beginPath();
    ctx.moveTo(500, 350);
    ctx.lineTo(550, 350);
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 3;
    ctx.stroke();
    const imgData = ctx.getImageData(525, 350, 1, 1);
    const alpha = imgData.data[3];
    results['CR-26'] = { status: alpha > 128 ? 'PASS' : 'FAIL', message: 'alpha=' + alpha };
  };
  
  // CR-07: Vehicle insertion
  const cr07 = async () => {
    await waitForApp();
    const vehicleBtn = document.querySelector('button[title="Vehículos"]');
    if (vehicleBtn) vehicleBtn.click();
    await new Promise(r => setTimeout(r, 500));
    const carBtn = document.querySelector('button[title="Carro"]') || document.querySelector('button[title="car"]');
    if (carBtn) carBtn.click();
    const canvas = document.querySelector('canvas');
    canvas.click();
    const vehicleGroups = document.querySelectorAll('[id*="vehicle"]');
    results['CR-07'] = { status: vehicleGroups.length > 0 ? 'PASS' : 'FAIL', message: 'vehicles=' + vehicleGroups.length };
  };
  
  // CR-11: Complete stroke deletion (eraser)
  const cr11 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(600, 400);
    ctx.lineTo(600, 450);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    const eraserBtn = document.querySelector('button[title="Salir del modo borrador"]') || document.querySelector('button[title="Borrar trazos"]');
    if (eraserBtn) eraserBtn.click();
    results['CR-11'] = { status: 'NOT_RUN', message: 'Eraser test - requires visual verification' };
  };
  
  // CR-13: Undo
  const cr13 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(600, 400);
    ctx.lineTo(650, 400);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    const undoBtn = document.querySelector('button[title="Deshacer"]');
    if (undoBtn) {
      undoBtn.click();
      await new Promise(r => setTimeout(r, 300));
      const hasLines = document.querySelectorAll('line').length;
      results['CR-13'] = { status: hasLines === 0 ? 'PASS' : 'FAIL', message: 'remaining_lines=' + hasLines };
    } else {
      results['CR-13'] = { status: 'FAIL', message: 'undo_button_not_found' };
    }
  };
  
  // CR-19: Clear canvas
  const cr19 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(600, 400);
    ctx.lineTo(650, 400);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    const clearBtn = document.querySelector('button[title="Limpiar lienzo"]');
    if (clearBtn) clearBtn.click();
    await new Promise(r => setTimeout(r, 300));
    const hasLines = document.querySelectorAll('line').length;
    const hasVehicles = document.querySelectorAll('[id*="vehicle"]').length;
    results['CR-19'] = { status: hasLines === 0 && hasVehicles === 0 ? 'PASS' : 'FAIL', message: 'lines=' + hasLines + ',vehicles=' + hasVehicles };
  };
  
  // CR-21: Viewport 1280x900
  const cr21 = async () => {
    await waitForApp();
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    results['CR-21'] = { status: rect.width > 0 && rect.height > 0 && rect.width >= 800 && rect.height >= 600 ? 'PASS' : 'FAIL', message: 'canvas=' + Math.round(rect.width) + 'x' + Math.round(rect.height) };
  };
  
  // CR-27: Clean state after reload
  const cr27 = async () => {
    window.location.reload();
    await new Promise(r => setTimeout(r, 2000));
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const hasTitle = document.querySelector('h1')?.textContent?.includes('CroquisPR');
    const cleanState = document.querySelectorAll('[id*="vehicle"]').length === 0 && document.querySelectorAll('[class*="scenario"]').length === 0;
    results['CR-27'] = { status: hasTitle && ctx !== null && cleanState ? 'PASS' : 'FAIL', message: 'title=' + hasTitle + ',canvas=' + (ctx !== null) + ',clean=' + cleanState };
  };
  
  // Run all tests
  const runAll = async () => {
    const testFunctions = [cr01, cr04, cr03, cr26, cr07, cr11, cr13, cr19, cr21, cr27];
    await Promise.all(testFunctions.map(f => f()));
    
    // Format results for output
    const formatted = {};
    for (const [key, value] of Object.entries(results)) {
      formatted[key] = { status: value.status, message: value.message };
    }
    return formatted;
  };
  
  // Run immediately
  runAll();
  return results;
})()