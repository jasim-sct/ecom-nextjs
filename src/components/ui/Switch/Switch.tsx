import React from 'react';
import styles from './Switch.module.scss';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onChange, label, disabled = false }) => {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <div
      onClick={handleToggle}
      className={`${styles.wrapper} ${disabled ? styles.disabled : ''}`}
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleToggle();
        }
      }}
    >
      <div className={`${styles.track} ${checked ? styles.checked : ''}`}>
        <div className={`${styles.thumb} ${checked ? styles.checked : ''}`} />
      </div>
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
};

export default Switch;
