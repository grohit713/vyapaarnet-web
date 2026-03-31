import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, helperText, id, ...props }, ref) => {
        const inputId = id || props.name;

        return (
            <div className={clsx("input-group", className)} style={{ marginBottom: '1.25rem', ...props.style }}>
                {label && (
                    <label
                        htmlFor={inputId}
                        style={{ display: 'block', marginBottom: '0.625rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--neutral-gray-700)', transition: 'color 0.2s' }}
                    >
                        {label}
                    </label>
                )}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                        ref={ref}
                        id={inputId}
                        className="modern-input"
                        style={{
                            width: '100%',
                            padding: '0.875rem 1rem',
                            borderRadius: '0.75rem',
                            border: `2px solid ${error ? '#ef4444' : '#e5e7eb'}`,
                            fontSize: '1rem',
                            outline: 'none',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            backgroundColor: '#ffffff',
                            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                        }}
                        onFocus={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary-teal)';
                            e.currentTarget.style.boxShadow = '0 0 0 4px rgba(20, 184, 166, 0.1)';
                            const label = e.currentTarget.parentElement?.previousElementSibling;
                            if (label) (label as HTMLElement).style.color = 'var(--primary-teal)';
                        }}
                        onBlur={(e) => {
                            e.currentTarget.style.borderColor = error ? '#ef4444' : '#e5e7eb';
                            e.currentTarget.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
                            const label = e.currentTarget.parentElement?.previousElementSibling;
                            if (label) (label as HTMLElement).style.color = 'var(--neutral-gray-700)';
                        }}
                        {...props}
                    />
                </div>
                {error && (
                    <p className="animate-fade-in" style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#ef4444', fontWeight: 500 }}>{error}</p>
                )}
                {helperText && !error && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--neutral-gray-400)' }}>{helperText}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';
