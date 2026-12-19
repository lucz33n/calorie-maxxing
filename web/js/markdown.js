/* Tiny, safe Markdown renderer for the chat: headings, bold, italics, code, lists, tables. */
function md(text) {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inl(c.trim()));
  const L = text.replace(/<think>[\s\S]*?<\/think>/g, '').split('\n'), o = [];
  let list = null, tb = false;
  const close = () => {
    if (list) { o.push('</' + list + '>'); list = null }
    if (tb) { o.push('</tbody></table></div>'); tb = false }
  };
  for (let i = 0; i < L.length; i++) {
    const l = L[i].trimEnd(); let m;
    if (!l.trim()) { close(); continue }
    if (m = l.match(/^#{1,4}\s+(.*)/)) { close(); o.push('<h4>' + inl(m[1]) + '</h4>') }
    else if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { close(); o.push('<hr>') }
    else if (!tb && l.includes('|') && /^\s*\|?\s*:?-{2,}[-:\s|]*$/.test(L[i + 1] || '')) {
      close(); tb = true;
      o.push('<div class=tw><table><thead><tr>' + cells(l).map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>'); i++;
    }
    else if (tb && l.includes('|')) o.push('<tr>' + cells(l).map(c => '<td>' + c + '</td>').join('') + '</tr>');
    else if (m = l.match(/^\s*(?:([-*\u2022])|(\d+)[.)])\s+(.*)/)) {
      const k = m[2] ? 'ol' : 'ul';
      if (list !== k) { close(); o.push(k === 'ol' ? '<ol start=' + m[2] + '>' : '<ul>'); list = k }
      o.push('<li>' + inl(m[3]) + '</li>');
    }
    else { close(); o.push('<p>' + inl(l) + '</p>') }
  }
  close();
  return o.join('');
}
if (typeof module !== 'undefined') module.exports = md;
