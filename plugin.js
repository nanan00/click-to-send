// Standalone Hermes Desktop plugin. Disable in Settings > Plugins to restore Enter-to-send.
const editor = '[data-slot="composer-root"] [data-slot="composer-rich-input"][contenteditable="true"]'
export default {
  id: 'click-to-send',
  name: 'Click to Send',
  register(ctx) {
    const style = document.createElement('style')
    style.textContent = `
      [data-slot="composer-root"] .portal-composer-placeholder {
        display: none !important;
      }
      /* Empty queue and attachment tracks otherwise each add a grid gap. */
      [data-slot="composer-root"] [data-slot="composer-surface"]:has(.portal-composer-body[data-expanded]:not([data-dictating],[data-voice-active])):not(:has(.portal-composer-queued,[data-slot="composer-attachments"])) {
        padding-top: 2px !important;
      }
      [data-slot="composer-root"] .portal-composer-body[data-expanded]:not([data-dictating],[data-voice-active]):not(:has(.portal-composer-queued,[data-slot="composer-attachments"])) {
        row-gap: 0 !important;
      }
      [data-slot="composer-root"] .portal-composer-body[data-expanded]:not([data-dictating],[data-voice-active]) > .portal-composer-field {
        padding-top: 0 !important;
      }
      ${editor}:is(:empty,[data-empty])::before { content: none !important; }
      [data-slot="composer-root"] .portal-composer-body:not([data-expanded]) > :is(.portal-composer-add,.portal-composer-tools,.portal-composer-field) {
        align-self: center !important;
      }
      [data-slot="composer-root"] .portal-composer-body > .portal-composer-add[data-slot="composer-leading-actions"] {
        align-self: end !important;
        min-height: var(--composer-control-size, 2.25rem) !important;
      }
      [data-slot="composer-root"] .portal-composer-add .portal-composer-attach {
        margin-block: 0 !important;
      }
      ${editor} {
        min-height: calc(1lh + 8px) !important;
        max-height: min(calc(10lh + 8px), 50dvh) !important;
        box-sizing: border-box !important;
        padding-block: 4px !important;
        overflow-y: auto !important;
        white-space: pre-wrap !important;
        tab-size: 4;
      }
      @media (max-height: 480px) {
        ${editor} { min-height: 1lh !important; max-height: min(calc(10lh + 8px), 32dvh) !important; }
      }
    `
    function keydown(e) {
      if (e.isComposing || e.keyCode === 229 || !(e.target instanceof Element)) return
      const field = e.target.closest(editor)
      if (!field || field.closest('[aria-disabled="true"]')) return
      if (e.key === 'Enter') {
        // Keep React's submit / steer / queue handlers out of this keystroke.
        // Use the same soft breaks as Shift+Enter, not DIV paragraphs. Chromium
        // keeps the native undo stack and emits input for Hermes draft sync.
        e.stopImmediatePropagation()
        if (e.ctrlKey || e.metaKey || e.altKey) { e.preventDefault(); return }
        if (!e.shiftKey && !e.defaultPrevented && document.activeElement === field &&
            document.execCommand('insertLineBreak')) e.preventDefault()
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        // Hermes also has an explicit send-next-queued shortcut in the editor.
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    }
    ctx.onDispose(() => {
      document.removeEventListener('keydown', keydown, true)
      style.remove()
    })
    document.head.append(style)
    document.addEventListener('keydown', keydown, true)
  }
}
