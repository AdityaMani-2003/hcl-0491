import React from 'react';
import { formatFieldLabel, formatINR } from '../api';

const MONEY_FIELDS = new Set([
  'basicSalary',
  'hra',
  'otherAllowance',
  'pf',
  'esi',
  'grossSalary',
  'absentDeduction',
  'netSalary',
  'totalDeductions',
]);

const HIDDEN_FIELDS = new Set(['password', 'empPassword', 'trace']);

function formatCellValue(key, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (MONEY_FIELDS.has(key)) return formatINR(value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function ResponseView({ data, emptyMessage = 'No matching records found.' }) {
  if (data === null || data === undefined || data === '') {
    return <div className="alert-info">{emptyMessage}</div>;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return <div className="alert-info">{emptyMessage}</div>;
    }

    const columns = [
      ...new Set(
        data.flatMap((row) =>
          Object.entries(row)
            .filter(([k, v]) => !HIDDEN_FIELDS.has(k) && (typeof v !== 'object' || v === null))
            .map(([k]) => k)
        )
      ),
    ];

    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col}>{formatFieldLabel(col)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row.id ?? row.empId ?? idx}>
                {columns.map((col) => (
                  <td key={col}>{formatCellValue(col, row[col])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (typeof data === 'object') {
    const entries = Object.entries(data).filter(([k]) => !HIDDEN_FIELDS.has(k));
    if (entries.length === 0) {
      return <div className="alert-info">{emptyMessage}</div>;
    }

    return (
      <div className="detail-grid">
        {entries.map(([key, val]) => (
          <div className="detail-item" key={key}>
            <span className="detail-label">{formatFieldLabel(key)}</span>
            <span className="detail-value">
              {val && typeof val === 'object' ? (
                <ResponseView data={val} emptyMessage={emptyMessage} />
              ) : (
                formatCellValue(key, val)
              )}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return <div className="alert-success">{String(data)}</div>;
}
