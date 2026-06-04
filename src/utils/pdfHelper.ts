// @ts-ignore
import html2pdf from 'html2pdf.js';

export async function exportToPDFWithOklchWorkaround(element: HTMLElement, options: any) {
  // Restore state tracking
  const stylesToRestore: { element: HTMLStyleElement; originalText: string }[] = [];
  const linksToRestore: { element: HTMLLinkElement; originalRel: string }[] = [];
  const tempStyleElements: HTMLStyleElement[] = [];

  try {
    // 1. Process all inline `<style>` tags
    const styleElements = Array.from(document.querySelectorAll('style')) as HTMLStyleElement[];
    for (const styleEl of styleElements) {
      if (styleEl.textContent && styleEl.textContent.includes('oklch')) {
        stylesToRestore.push({
          element: styleEl,
          originalText: styleEl.textContent,
        });
        // Replace oklch(...) with a safe design-color like #64748b (Slate 500)
        styleEl.textContent = styleEl.textContent.replace(/oklch\((?:[^()]+|\([^()]*\))*\)/g, '#64748b');
      }
    }

    // 2. Process all `<link rel="stylesheet">` tags
    const linkElements = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
    for (const linkEl of linkElements) {
      try {
        const sheet = Array.from(document.styleSheets).find(s => s.href === linkEl.href);
        if (sheet) {
          let cssText = '';
          try {
            const rules = Array.from(sheet.cssRules);
            cssText = rules.map(r => r.cssText).join('\n');
          } catch (e) {
            // CORS error when reading cssRules
          }

          // If same-origin but blocked, attempt to fetch content directly
          if (!cssText && linkEl.href && linkEl.href.startsWith(window.location.origin)) {
            const res = await fetch(linkEl.href);
            if (res.ok) {
              cssText = await res.text();
            }
          }

          // If we retrieved stylesheets content containing "oklch", sanitize and inject
          if (cssText && cssText.includes('oklch')) {
            const sanitizedCss = cssText.replace(/oklch\((?:[^()]+|\([^()]*\))*\)/g, '#64748b');
            const tempStyle = document.createElement('style');
            tempStyle.textContent = sanitizedCss;
            document.head.appendChild(tempStyle);
            tempStyleElements.push(tempStyle);

            // Disable original stylesheet
            linksToRestore.push({
              element: linkEl,
              originalRel: linkEl.rel,
            });
            linkEl.rel = 'alternate';
          }
        }
      } catch (err) {
        console.error('Error preprocessing link tag:', err);
      }
    }

    // 3. Render HTML to PDF and await export completion
    await html2pdf().set(options).from(element).save();

  } catch (err) {
    console.error('Failed to generate PDF with oklch workaround:', err);
    throw err;
  } finally {
    // 4. Cleanup & restore original colors instantly to avoid user-visible flicker
    for (const item of stylesToRestore) {
      item.element.textContent = item.originalText;
    }
    for (const item of linksToRestore) {
      item.element.rel = item.originalRel;
    }
    for (const tempStyle of tempStyleElements) {
      if (tempStyle.parentNode) {
        tempStyle.parentNode.removeChild(tempStyle);
      }
    }
  }
}
