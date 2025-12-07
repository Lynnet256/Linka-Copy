/**
 * Advanced Input Component with Validation States
 * Supports multiple input types, validation, real-time feedback, and accessibility
 */

import React, { forwardRef, useState, useCallback } from 'react';
import { Eye, EyeOff, Search, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface BaseInputProps {
  label?: string;
  error?: string;
  success?: string;
  warning?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  validationState?: 'idle' | 'valid' | 'invalid' | 'warning';
  clearable?: boolean;
  onClear?: () => void;
}

export interface TextInputProps extends BaseInputProps {
  type?: 'text' | 'email' | 'password' | 'url' | 'tel' | 'search';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  autoComplete?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  showPasswordToggle?: boolean;
  debounced?: boolean;
  debounceDelay?: number;
}

export interface NumberInputProps extends BaseInputProps {
  type: 'number';
  placeholder?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
}

export interface SelectInputProps extends BaseInputProps {
  type: 'select';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  searchable?: boolean;
}

const AdvancedInput = forwardRef<HTMLInputElement, TextInputProps | NumberInputProps | SelectInputProps>(
  (props, ref) => {
    const {
      label,
      error,
      success,
      warning,
      helperText,
      disabled = false,
      required = false,
      loading = false,
      leftIcon,
      rightIcon,
      variant = 'default',
      size = 'md',
      fullWidth = false,
      validationState = 'idle',
      clearable = false,
      onClear,
      onBlur,
      onFocus,
      onChange,
      className = '',
      ...inputProps
    } = props;

    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [isSearchable, setIsSearchable] = useState(false);

    // Determine validation state based on props
    const state = validationState || (error ? 'invalid' : success ? 'valid' : warning ? 'warning' : 'idle');

    // Size classes
    const sizeClasses = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-5 text-base'
    };

    // Variant classes
    const variantClasses = {
      default: 'border border-gray-300 bg-white hover:border-gray-400 focus:border-blue-500',
      filled: 'border-0 bg-gray-100 hover:bg-gray-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20',
      outlined: 'border-2 border-gray-300 bg-transparent hover:border-gray-400 focus:border-blue-500'
    };

    // State classes
    const stateClasses = {
      idle: variantClasses[variant],
      valid: `${variantClasses[variant]} border-green-500 focus:border-green-500`,
      invalid: `${variantClasses[variant]} border-red-500 focus:border-red-500`,
      warning: `${variantClasses[variant]} border-yellow-500 focus:border-yellow-500`
    };

    // Icon positions
    const leftIconPadding = leftIcon ? 'pl-10' : '';
    const rightIconPadding = (rightIcon || (inputProps.type === 'password' && 'showPasswordToggle' in props)) ? 'pr-10' : '';

    const handleFocus = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(event);
    }, [onFocus]);

    const handleBlur = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(event);
    }, [onBlur]);

    const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
    }, [onChange]);

    const togglePasswordVisibility = useCallback(() => {
      setShowPassword(prev => !prev);
    }, []);

    const renderInput = () => {
      if (inputProps.type === 'select') {
        const selectProps = inputProps as SelectInputProps;
        return (
          <select
            ref={ref as any}
            value={selectProps.value}
            defaultValue={selectProps.defaultValue}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            disabled={disabled}
            className={`
              ${sizeClasses[size]}
              ${stateClasses[state]}
              ${leftIconPadding}
              ${rightIconPadding}
              w-full
              rounded-md
              transition-colors
              duration-200
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:ring-opacity-20
              disabled:opacity-50
              disabled:cursor-not-allowed
              ${className}
            `}
            aria-invalid={state === 'invalid'}
            aria-describedby={`${label ? `${inputProps.id || 'input'}-label` : ''} ${helperText ? `${inputProps.id || 'input'}-helper` : ''} ${error ? `${inputProps.id || 'input'}-error` : ''}`}
          >
            {selectProps.placeholder && (
              <option value="" disabled>
                {selectProps.placeholder}
              </option>
            )}
            {selectProps.options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
        );
      }

      const inputType = inputProps.type === 'password' && showPassword ? 'text' : inputProps.type;
      const isPasswordInput = inputProps.type === 'password' && 'showPasswordToggle' in props && props.showPasswordToggle;

      return (
        <div className="relative">
          <input
            ref={ref}
            type={inputType}
            value={inputProps.value}
            defaultValue={inputProps.defaultValue}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            disabled={disabled}
            className={`
              ${sizeClasses[size]}
              ${stateClasses[state]}
              ${leftIconPadding}
              ${rightIconPadding}
              w-full
              rounded-md
              transition-all
              duration-200
              focus:outline-none
              focus:ring-2
              focus:ring-blue-500
              focus:ring-opacity-20
              disabled:opacity-50
              disabled:cursor-not-allowed
              ${className}
            `}
            aria-invalid={state === 'invalid'}
            aria-describedby={`${label ? `${inputProps.id || 'input'}-label` : ''} ${helperText ? `${inputProps.id || 'input'}-helper` : ''} ${error ? `${inputProps.id || 'input'}-error` : ''}`}
            {...(inputProps as any)}
          />
          
          {/* Right side icons */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-1">
            {loading && (
              <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
            )}
            
            {success && state === 'valid' && (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            
            {(error && state === 'invalid') && (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
            
            {warning && state === 'warning' && (
              <AlertCircle className="w-4 h-4 text-yellow-500" />
            )}
            
            {isPasswordInput && (
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="text-gray-400 hover:text-gray-600 focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            )}
            
            {clearable && inputProps.value && !disabled && (
              <button
                type="button"
                onClick={onClear}
                className="text-gray-400 hover:text-gray-600 focus:outline-none"
                tabIndex={-1}
                aria-label="Clear input"
              >
                <span className="text-sm">×</span>
              </button>
            )}
            
            {rightIcon && !loading && !success && !error && !warning && !isPasswordInput && !clearable}
          </div>
        </div>
      );
    };

    const inputId = inputProps.id || 'input';
    const labelId = label ? `${inputId}-label` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const successId = success ? `${inputId}-success` : undefined;
    const warningId = warning ? `${inputId}-warning` : undefined;

    return (
      <div className={`${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50' : ''}`}>
        {/* Label */}
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className={`
              block text-sm font-medium text-gray-700 mb-1
              ${disabled ? 'text-gray-400' : ''}
              ${required ? 'after:content-["*"] after:ml-0.5 after:text-red-500' : ''}
            `}
          >
            {label}
          </label>
        )}
        
        {/* Left icon */}
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <div className="text-gray-400">
              {leftIcon}
            </div>
          </div>
        )}
        
        {/* Input */}
        {renderInput()}
        
        {/* Helper text */}
        {helperText && !error && !success && !warning && (
          <p
            id={helperId}
            className="mt-1 text-sm text-gray-500"
            role="status"
            aria-live="polite"
          >
            {helperText}
          </p>
        )}
        
        {/* Error message */}
        {error && (
          <p
            id={errorId}
            className="mt-1 text-sm text-red-600"
            role="alert"
            aria-live="polite"
          >
            {error}
          </p>
        )}
        
        {/* Success message */}
        {success && (
          <p
            id={successId}
            className="mt-1 text-sm text-green-600"
            role="status"
            aria-live="polite"
          >
            {success}
          </p>
        )}
        
        {/* Warning message */}
        {warning && (
          <p
            id={warningId}
            className="mt-1 text-sm text-yellow-600"
            role="status"
            aria-live="polite"
          >
            {warning}
          </p>
        )}
      </div>
    );
  }
);

AdvancedInput.displayName = 'AdvancedInput';

export default AdvancedInput;