// Descripción: Divide el texto de .jittery en <span> para aplicar efecto jitter con delays.

$(function () {
  var $jittery = $('.jittery'),
      aText = $jittery.text().split(''),
      letters = '';

  for (var i = 0; i < aText.length; i++) {
      letters += '<span>' + (aText[i] === ' ' ? '&nbsp;' : aText[i]) + '</span>';
  }

  $jittery.empty().append(letters);

  $.each($('span', $jittery), function (i) {
      // Cada letra tendrá un delay incremental (70ms * index)
      $(this).css('animation-delay', (i * 70) + 'ms');
  });
});
