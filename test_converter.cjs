const fs = require('fs');

function testDrawImage(resizeMode, resizeWidth, resizeHeight, sourceWidth, sourceHeight) {
  let fw = resizeWidth || sourceWidth;
  let fh = resizeHeight || sourceHeight;

  if (resizeMode === 'fit' && (resizeWidth || resizeHeight)) {
    const s = Math.min((resizeWidth || Infinity) / sourceWidth, (resizeHeight || Infinity) / sourceHeight);
    fw = Math.round(sourceWidth * s); fh = Math.round(sourceHeight * s);
  } else if (resizeMode === 'fit-no-pad' && (resizeWidth || resizeHeight)) {
    const s = Math.min((resizeWidth || sourceWidth) / sourceWidth, (resizeHeight || sourceHeight) / sourceHeight);
    fw = Math.round(sourceWidth * s); fh = Math.round(sourceHeight * s);
  } else if (resizeMode === 'fill' && (resizeWidth || resizeHeight)) {
    const s = Math.max((resizeWidth || 0) / sourceWidth, (resizeHeight || 0) / sourceHeight);
    fw = Math.round(sourceWidth * s); fh = Math.round(sourceHeight * s);
  } else if (resizeMode === 'circular' && resizeWidth && resizeHeight) {
    fw = fh = Math.min(resizeWidth, resizeHeight);
  } else if (resizeMode === 'none') {
    fw = sourceWidth; fh = sourceHeight;
  }

  let logs = [];
  logs.push(`Canvas Size: ${fw}x${fh}`);

  if (resizeMode === 'fill' && (resizeWidth || resizeHeight)) {
    const sa = sourceWidth / sourceHeight;
    const ta = fw / fh;
    let sx = 0, sy = 0, sw = sourceWidth, sh = sourceHeight;
    if (sa > ta) { sw = sourceHeight * ta; sx = (sourceWidth - sw) / 2; }
    else         { sh = sourceWidth / ta;  sy = (sourceHeight - sh) / 2; }
    logs.push(`drawImage(source, ${sx}, ${sy}, ${sw}, ${sh}, 0, 0, ${fw}, ${fh})`);
  } else if (resizeMode === 'stretch' && resizeWidth && resizeHeight) {
    logs.push(`drawImage(source, 0, 0, ${fw}, ${fh})`);
  } else {
    const s  = Math.min(fw / sourceWidth, fh / sourceHeight);
    const sw = sourceWidth * s, sh = sourceHeight * s;
    const dx = (fw - sw) / 2, dy = (fh - sh) / 2;
    logs.push(`drawImage(source, ${dx}, ${dy}, ${sw}, ${sh})`);
  }

  return logs.join('\n');
}

console.log("TEST: custom 640x400 from 354x600");
console.log(testDrawImage('custom', 640, 400, 354, 600));

console.log("\nTEST: stretch 640x400 from 354x600");
console.log(testDrawImage('stretch', 640, 400, 354, 600));
