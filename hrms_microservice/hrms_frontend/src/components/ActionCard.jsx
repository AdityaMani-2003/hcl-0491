import React, { useState } from 'react';
import ResponseView from './ResponseView';

export default function ActionCard({
  badge,
  title,
  subtitle,
  submitLabel,
  onSubmitAction,
  emptyMessage,
  renderResult,
  children,
}) {
  const [status, setStatus] = useState({
    loading: false,
    done: false,
    data: null,
    error: null,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const formValues = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ loading: true, done: false, data: null, error: null });

    try {
      const responseData = await onSubmitAction(formValues);
      setStatus({ loading: false, done: true, data: responseData, error: null });
    } catch (err) {
      setStatus({
        loading: false,
        done: false,
        data: null,
        error: err?.message || 'Unexpected error occurred.',
      });
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        {badge && <span className="chip">{badge}</span>}
        <h2>{title}</h2>
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
      </div>

      <form onSubmit={handleSubmit} className="card-form">
        <div className="form-grid">{children}</div>
        <div className="card-actions">
          <button type="submit" className="btn-primary" disabled={status.loading}>
            {status.loading ? 'Processing...' : submitLabel}
          </button>
        </div>
      </form>

      {(status.error || status.done) && (
        <div className="card-output" aria-live="polite">
          {status.error ? (
            <div className="alert-error">{status.error}</div>
          ) : renderResult ? (
            renderResult(status.data)
          ) : (
            <ResponseView data={status.data} emptyMessage={emptyMessage} />
          )}
        </div>
      )}
    </section>
  );
}
