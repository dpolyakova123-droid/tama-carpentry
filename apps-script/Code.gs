/**
 * TAMA Carpentry & Cabinetry — website quote form.
 * Receives the form from the website and emails it to Tama, with photos,
 * and sends the customer a copy. Runs from Tama's Google account.
 */
var TO = 'tamaccinfo@gmail.com';
var SITE = 'https://dpolyakova123-droid.github.io/tama-carpentry/';

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d._honey) return reply({ ok: true }); // bot

    var fields = [
      ['Name', d.name], ['Phone', d.phone], ['Email', d.email],
      ['Address', d.address], ['Type of work', d.type_of_work], ['Scope of work', d.scope]
    ];
    var rows = fields.map(function (f) {
      return '<tr><td style="padding:6px 12px 6px 0;color:#63432D;font-weight:bold;vertical-align:top">' + f[0] +
        '</td><td style="padding:6px 0;white-space:pre-wrap">' + esc(f[1]) + '</td></tr>';
    }).join('');
    var table = '<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">' + rows + '</table>';
    var plain = fields.map(function (f) { return f[0] + ': ' + (f[1] || ''); }).join('\n');

    var files = (d.files || []).slice(0, 5).map(function (f, i) {
      return Utilities.newBlob(Utilities.base64Decode(f.data), f.type || 'image/jpeg', f.name || ('photo' + (i + 1) + '.jpg'));
    });

    var opts = {
      htmlBody: '<p style="font-family:Arial,sans-serif">New quote request from the website:</p>' + table +
        (files.length ? '<p style="font-family:Arial,sans-serif">' + files.length + ' photo(s) attached.</p>' : ''),
      name: 'TAMA Website',
      attachments: files
    };
    if (d.email) opts.replyTo = d.email;
    MailApp.sendEmail(TO, 'New quote request: ' + (d.name || 'website') + (d.type_of_work ? ' — ' + d.type_of_work : ''), plain, opts);

    if (d.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) {
      var msg = 'Thanks for your request! Tama has received it and will get back to you soon.\n\n' +
        'Need to change or add something? Just reply to this email, or call or text 0404 744 222.\n\n' +
        'Here is what you sent:\n' + plain + '\n\n' + SITE + '\nTAMA Carpentry & Cabinetry — Built with skill. Finished with care.';
      MailApp.sendEmail(d.email, 'We received your request — TAMA Carpentry & Cabinetry', msg, {
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px">' +
          '<p>Thanks for your request! Tama has received it and will get back to you soon.</p>' +
          '<p>Need to change or add something? Just reply to this email, or call or text <b>0404 744 222</b>.</p>' +
          '<p>Here is what you sent:</p>' + table +
          '<p style="margin-top:20px"><a href="' + SITE + '">TAMA Carpentry &amp; Cabinetry</a><br><i>Built with skill. Finished with care.</i></p></div>',
        name: 'TAMA Carpentry & Cabinetry',
        replyTo: TO
      });
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to grant email permission and send yourself a test. */
function testSend() {
  MailApp.sendEmail(TO, 'Website form test', 'If you see this, the website form script can send email.');
}
