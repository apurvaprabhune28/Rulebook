(() => {
  const pageStyles = new Map();
  const selectionStyles = new Map();
  const rangesByRoot = new Map();
  const properties = [
    'font-family', 'font-size', 'font-weight', 'font-style', 'font-stretch',
    'line-height', 'letter-spacing', 'color', 'text-transform',
    'font-variation-settings', 'font-feature-settings', 'font-optical-sizing'
  ];
  const ignored = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
  const range = document.createRange();

  function record(styles, style, sample) {
    if (!style.fontFamily || style.visibility !== 'visible' || style.display === 'none') return;
    const values = properties.map(property => style.getPropertyValue(property));
    const key = JSON.stringify(values);
    const existing = styles.get(key);
    if (existing) {
      existing.uses++;
      return;
    }
    styles.set(key, {
      css: Object.fromEntries(properties.map((property, index) => [property, values[index]])),
      sample: Array.from(sample.replace(/\s+/g, ' ').trim()).slice(0, 90).join(''),
      uses: 1
    });
  }

  function selectedText(node) {
    const root = node.getRootNode();
    if (!rangesByRoot.has(root)) {
      const selection = root.getSelection?.();
      const ranges = [];
      if (selection && !selection.isCollapsed) {
        for (let index = 0; index < selection.rangeCount; index++) {
          const selectedRange = selection.getRangeAt(index);
          if (!selectedRange.collapsed) ranges.push(selectedRange);
        }
      }
      rangesByRoot.set(root, ranges);
    }
    return rangesByRoot.get(root)
      .filter(selectedRange => selectedRange.intersectsNode(node))
      .map(selectedRange => {
        const start = selectedRange.startContainer === node ? selectedRange.startOffset : 0;
        const end = selectedRange.endContainer === node ? selectedRange.endOffset : node.length;
        return node.data.slice(start, end);
      })
      .join(' ');
  }

  function visit(root) {
    const pending = [root.documentElement];
    while (pending.length) {
      const element = pending.pop();
      if (ignored.has(element.tagName)) continue;
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.opacity === '0') continue;
      const assigned = element instanceof HTMLSlotElement ? element.assignedNodes() : [];
      const children = assigned.length ? assigned : (element.shadowRoot || element).childNodes;
      let sample = '';
      let selectionSample = '';
      for (const node of children) {
        if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) continue;
        range.selectNodeContents(node);
        if (!range.getClientRects().length) continue;
        sample += node.data;
        const fragment = selectedText(node);
        if (fragment.trim()) selectionSample += ` ${fragment}`;
      }
      if (sample) record(pageStyles, style, sample);
      if (selectionSample) record(selectionStyles, style, selectionSample);
      for (let index = children.length - 1; index >= 0; index--) {
        if (children[index].nodeType === Node.ELEMENT_NODE) pending.push(children[index]);
      }
      if (!element.getClientRects().length && style.display !== 'contents') continue;
      for (const pseudo of ['::before', '::after']) {
        const generated = getComputedStyle(element, pseudo);
        const quoted = generated.content.match(/^(['"])([\s\S]*?)\1(?:\s*\/.*)?$/);
        if (quoted?.[2].trim()) record(pageStyles, generated, quoted[2]);
      }
      if (style.display === 'list-item' && (style.listStyleType !== 'none' || style.listStyleImage !== 'none')) {
        const marker = getComputedStyle(element, '::marker');
        if (marker.content !== 'none' && marker.content !== '""') record(pageStyles, marker, '•');
      }
    }
  }

  visit(document);
  return { page: [...pageStyles.values()], selection: [...selectionStyles.values()] };
})();
