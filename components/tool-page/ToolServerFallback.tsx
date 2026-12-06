interface ToolServerFallbackProps {
  action: string;
  description: string;
  summary: string;
  formLabel: string;
  fileLabel: string;
  submitLabel: string;
  note: string;
  accept?: string;
}

/**
 * No-JS tool fallback. It contains the visible tool explanation and a native
 * file-input form in the server HTML; ToolHydrationGate replaces it once the
 * client workspace is ready.
 */
export default function ToolServerFallback({
  action,
  description,
  summary,
  formLabel,
  fileLabel,
  submitLabel,
  note,
  accept,
}: ToolServerFallbackProps) {
  return (
    <div
      data-tool-server-fallback
      className="rounded-surface border border-hairline bg-canvas p-5 shadow-card md:p-6"
    >
      {description ? (
        <p
          data-tool-fallback-description
          className="text-body-md text-ink-secondary"
        >
          {description}
        </p>
      ) : null}
      {summary ? (
        <p
          data-tool-fallback-summary
          className="mt-2 text-sm leading-relaxed text-ink-mute2"
        >
          {summary}
        </p>
      ) : null}

      <noscript>
        <form
          action={action}
          method="get"
          aria-label={formLabel}
          data-tool-fallback-form
          className="mt-5 rounded-surface border border-dashed border-hairline bg-canvas-soft/40 p-4"
        >
          <label
            htmlFor="tool-fallback-file"
            className="block text-sm font-semibold text-ink"
          >
            {fileLabel}
          </label>
          <input
            id="tool-fallback-file"
            name="file"
            type="file"
            accept={accept}
            required
            className="mt-2 block w-full text-sm text-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-brand/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-deep"
          />
          <button
            type="submit"
            className="btn-brand-primary mt-3 inline-flex min-h-[40px] items-center justify-center px-4 py-2 text-sm font-semibold"
          >
            {submitLabel}
          </button>
        </form>
      </noscript>

      {note ? (
        <p className="mt-3 text-xs leading-relaxed text-ink-mute">{note}</p>
      ) : null}
    </div>
  );
}
