import React, { useRef, useState } from 'react';
import styles from './OTPInput.module.scss';

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
}

export const OTPInput: React.FC<OTPInputProps> = ({ length = 6, value, onChange }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [digits, setDigits] = useState<string[]>(Array(length).fill(''));

  const handleChange = (val: string, index: number) => {
    const newDigits = [...digits];
    // Take only the last character entered
    newDigits[index] = val.slice(-1);
    setDigits(newDigits);
    onChange(newDigits.join(''));

    // Move focus forward if value entered
    if (val && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').slice(0, length).split('');
    const newDigits = [...digits];
    data.forEach((char, idx) => {
      newDigits[idx] = char;
      if (inputsRef.current[idx]) {
        inputsRef.current[idx]!.value = char;
      }
    });
    setDigits(newDigits);
    onChange(newDigits.join(''));
    inputsRef.current[Math.min(data.length, length - 1)]?.focus();
  };

  return (
    <div className={styles.container}>
      {Array(length)
        .fill(null)
        .map((_, index) => (
          <input
            key={index}
            type="text"
            pattern="[0-9]*"
            inputMode="numeric"
            maxLength={1}
            value={digits[index]}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            className={styles.otpBox}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
    </div>
  );
};
export default OTPInput;
