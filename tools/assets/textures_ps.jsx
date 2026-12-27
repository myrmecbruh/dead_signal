// Photoshop step: tile 3x3, sharpen and shrink across the seams, then keep the middle tile. SRC and OUT are set by the caller.
app.displayDialogs = DialogModes.NO; app.preferences.rulerUnits = Units.PIXELS;
var names = ['floor_plate','floor_grate','floor_check','wall_panel','concrete','rail_metal','noise_detail'], log = [];
for (var i = 0; i < names.length; i++) {
  var s = app.open(new File(SRC + '/' + names[i] + '_src.png')); s.selection.selectAll(); s.selection.copy(); s.close(SaveOptions.DONOTSAVECHANGES);
  var d = app.documents.add(3072, 3072, 72, 'ds_' + names[i], NewDocumentMode.GRAYSCALE, DocumentFill.WHITE);
  for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) {
    var X = x * 1024, Y = y * 1024; d.selection.select([[X, Y], [X + 1024, Y], [X + 1024, Y + 1024], [X, Y + 1024]]); d.paste();
    var b = d.activeLayer.bounds; d.activeLayer.translate(X - b[0].as('px'), Y - b[1].as('px'));
  }
  d.flatten();
  if (names[i] != 'noise_detail') d.activeLayer.applyUnSharpMask(60, 3, 0);
  d.resizeImage(UnitValue(768, 'px'), UnitValue(768, 'px'), 72, ResampleMethod.BICUBICSHARPER);
  d.crop([256, 256, 512, 512]);
  var o = new PNGSaveOptions(); o.compression = 9; d.saveAs(new File(OUT + '/' + names[i] + '.png'), o, true, Extension.LOWERCASE);
  log.push(names[i] + ' ' + d.width + 'x' + d.height); d.close(SaveOptions.DONOTSAVECHANGES);
}
log.join('; ');
